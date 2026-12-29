import assert from "node:assert/strict";
import test from "node:test";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

function extractCookie(res) {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0];
}

test("1. Public pages, category routes, demo invitations, sitemap & robots return 200", async () => {
  const paths = [
    "/",
    "/gallery",
    "/categories",
    "/categories/birthday",
    "/categories/wedding",
    "/categories/anniversary",
    "/categories/baby-shower",
    "/categories/graduation",
    "/categories/engagement",
    "/categories/greeting-cards",
    "/order",
    "/i/emma-25th-birthday",
    "/i/kavinda-and-nethmi-wedding",
    "/i/rohan-and-amaya-anniversary",
    "/i/baby-arav-shower",
    "/i/warm-wishes-greeting-card",
    "/sitemap.xml",
    "/robots.txt",
  ];

  for (const p of paths) {
    const res = await fetch(`${BASE_URL}${p}`);
    assert.equal(res.status, 200, `Expected 200 for ${p}, got ${res.status}`);
    if (p === "/") {
      assert.equal(res.headers.get("x-content-type-options"), "nosniff");
      assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");
      assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    }
  }

  // Branded 404 check
  const nfRes = await fetch(`${BASE_URL}/i/definitely-does-not-exist`);
  assert.equal(nfRes.status, 404);
  const nfHtml = await nfRes.text();
  assert.ok(nfHtml.includes("404"), "Expected custom 404 page content");
});

test("2. Unauthenticated access to /dashboard, /admin, and admin APIs is blocked", async () => {
  const dashRes = await fetch(`${BASE_URL}/dashboard`, { redirect: "manual" });
  assert.ok([302, 307].includes(dashRes.status), `Expected redirect on /dashboard, got ${dashRes.status}`);

  const adminPageRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  assert.ok([302, 307].includes(adminPageRes.status), `Expected redirect on /admin, got ${adminPageRes.status}`);

  const adminApiRes = await fetch(`${BASE_URL}/api/admin/rsvps/export`);
  assert.equal(adminApiRes.status, 401);
});

test("3. Full customer & admin lifecycle: register, upload, order, RBAC, editor publish, RSVP, CSV export", async () => {
  const uniqueSuffix = Date.now();
  const custEmail = `e2e.customer.${uniqueSuffix}@example.com`;
  const custPass = "TestPass123!";

  // Register new customer
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: custEmail,
      password: custPass,
      fullName: "E2E Customer",
      phone: "+94770001122",
      country: "Sri Lanka",
      preferredLanguage: "en",
    }),
  });
  assert.equal(regRes.status, 201, "Customer registration should succeed");
  const custCookie = extractCookie(regRes);
  assert.ok(custCookie.includes("mm_session="), "Session cookie should be set");

  // Duplicate registration fails
  const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: custEmail,
      password: custPass,
      fullName: "E2E Customer",
    }),
  });
  assert.equal(dupRes.status, 400);

  // Customer cannot access admin API (403)
  const forbiddenRes = await fetch(`${BASE_URL}/api/admin/rsvps/export`, {
    headers: { Cookie: custCookie },
  });
  assert.equal(forbiddenRes.status, 403, "Customer must be forbidden from admin API");

  // Customer can access /dashboard
  const dashRes = await fetch(`${BASE_URL}/dashboard`, {
    headers: { Cookie: custCookie },
  });
  assert.equal(dashRes.status, 200);

  // Image upload validation: reject invalid mime type
  const badForm = new FormData();
  badForm.append("files", new Blob(["hello"], { type: "text/plain" }), "bad.txt");
  const badUploadRes = await fetch(`${BASE_URL}/api/uploads`, {
    method: "POST",
    body: badForm,
  });
  assert.equal(badUploadRes.status, 400);

  // Image upload validation: reject spoofed MIME type (plain text claiming image/png)
  const spoofForm = new FormData();
  spoofForm.append("files", new Blob(["<script>alert(1)</script>"], { type: "image/png" }), "evil.png");
  const spoofUploadRes = await fetch(`${BASE_URL}/api/uploads`, {
    method: "POST",
    body: spoofForm,
  });
  assert.equal(spoofUploadRes.status, 400, "Spoofed image/png must be rejected by magic bytes check");

  // Valid PNG upload (proper PNG header + length >= 12)
  const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  const goodForm = new FormData();
  goodForm.append("files", new Blob([pngBytes], { type: "image/png" }), "sample.png");
  const uploadRes = await fetch(`${BASE_URL}/api/uploads`, {
    method: "POST",
    body: goodForm,
  });
  assert.equal(uploadRes.status, 201);
  const uploadJson = await uploadRes.json();
  assert.equal(uploadJson.uploads.length, 1);

  // Create order
  const orderRes = await fetch(`${BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: custCookie,
    },
    body: JSON.stringify({
      customerName: "E2E Customer",
      customerEmail: custEmail,
      contactNumber: "+94770001122",
      country: "Sri Lanka",
      preferredLanguage: "en",
      eventType: "birthday",
      templateId: "tpl-bday-1",
      packageId: "pkg-signature",
      eventPersonName: "Nimalika Jayasinghe",
      eventDate: "2027-11-20",
      eventTime: "7:00 PM",
      eventVenue: "Cinnamon Grand Colombo",
      googleMapsUrl: "https://maps.google.com/?q=Cinnamon+Grand+Colombo",
      invitationMessage: "Join us to celebrate Nimalika's special birthday evening!",
      currency: "LKR",
      uploads: uploadJson.uploads,
    }),
  });
  assert.equal(orderRes.status, 201);
  const { order, orderToken } = await orderRes.json();
  assert.ok(order.order_number.startsWith("MM-"));
  assert.ok(orderToken, "Expected signed orderToken for secure guest checkout");

  // Unauthenticated checkout without token or session MUST be rejected (403)
  const unauthCheckoutRes = await fetch(`${BASE_URL}/api/payments/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: order.id, gateway: "payhere" }),
  });
  assert.equal(unauthCheckoutRes.status, 403, "Unauthorized payment checkout must return 403");

  // Payment checkout WITH valid signed orderToken succeeds and reports awaiting configuration
  const checkoutRes = await fetch(`${BASE_URL}/api/payments/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId: order.id, gateway: "payhere", orderToken }),
  });
  assert.equal(checkoutRes.status, 200);
  const checkoutJson = await checkoutRes.json();
  assert.equal(checkoutJson.configured, false);

  // Customer requests revision on own order
  const revRes = await fetch(`${BASE_URL}/api/customer/revisions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: custCookie,
    },
    body: JSON.stringify({
      orderId: order.id,
      message: "Please use warm champagne gold accents.",
    }),
  });
  assert.equal(revRes.status, 201);

  // Admin login
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL || "admin@momentsandmagic.com",
      password: process.env.ADMIN_SEED_PASSWORD || "ChangeMe123!",
    }),
  });
  assert.equal(adminLoginRes.status, 200);
  const adminCookie = extractCookie(adminLoginRes);

  // Admin updates order internal notes & verifies payment
  const patchOrderRes = await fetch(`${BASE_URL}/api/admin/orders/${order.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: adminCookie,
    },
    body: JSON.stringify({
      status: "Designing",
      payment_status: "verified",
      internal_notes: "Customer requested gold foil look",
    }),
  });
  assert.equal(patchOrderRes.status, 200);
  const patchedOrder = await patchOrderRes.json();
  assert.equal(patchedOrder.order.internal_notes, "Customer requested gold foil look");

  // Admin template PATCH rejects javascript: cover_image URL
  const badTplRes = await fetch(`${BASE_URL}/api/admin/templates/tpl-bday-1`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: adminCookie,
    },
    body: JSON.stringify({ cover_image: "javascript:alert(1)" }),
  });
  assert.equal(badTplRes.status, 400);

  // Admin notifications mark read
  const notifRes = await fetch(`${BASE_URL}/api/admin/notifications`, {
    method: "POST",
    headers: { Cookie: adminCookie },
  });
  assert.equal(notifRes.status, 200);

  // Admin FAQ add + delete
  const faqAddRes = await fetch(`${BASE_URL}/api/admin/content`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      type: "faq",
      faq: { question_en: "Test FAQ?", answer_en: "Test FAQ answer." },
    }),
  });
  assert.equal(faqAddRes.status, 200);
  const { faq: addedFaq } = await faqAddRes.json();
  const faqDelRes = await fetch(`${BASE_URL}/api/admin/content?faqId=${encodeURIComponent(addedFaq.id)}`, {
    method: "DELETE",
    headers: { Cookie: adminCookie },
  });
  assert.equal(faqDelRes.status, 200);

  // Admin creates and publishes personalized invitation
  const customSlug = `nimalika-birthday-${uniqueSuffix}`;
  const pubRes = await fetch(`${BASE_URL}/api/admin/invitations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: adminCookie,
    },
    body: JSON.stringify({
      order_id: order.id,
      template_id: "tpl-bday-1",
      customer_id: order.customer_id,
      slug: customSlug,
      title: "Nimalika's Birthday Celebration",
      template_type: "birthday",
      language: "en",
      status: "published",
      config: {
        eventTitle: "Celebrate With Us",
        personName: "Nimalika Jayasinghe",
        eventDate: "2027-11-20",
        eventTime: "7:00 PM",
        venueName: "Cinnamon Grand Colombo",
        message: "Join us to celebrate Nimalika's special birthday evening!",
        palette: {
          primary: "#C68F91",
          accent: "#C5A46D",
          background: "#FFFCF8",
          text: "#352923",
        },
        animationsEnabled: true,
        countdownEnabled: true,
        rsvpEnabled: true,
        musicTrack: "champagne-waltz",
        photos: [uploadJson.uploads[0].fileUrl],
      },
    }),
  });
  assert.equal(pubRes.status, 201);
  const { invitation } = await pubRes.json();
  assert.equal(invitation.slug, customSlug);

  // Public invitation URL works!
  const invPageRes = await fetch(`${BASE_URL}/i/${customSlug}`);
  assert.equal(invPageRes.status, 200);
  const invHtml = await invPageRes.text();
  assert.ok(invHtml.includes("Nimalika Jayasinghe"));

  // Guest submits RSVP
  const rsvpRes = await fetch(`${BASE_URL}/api/rsvps`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      invitationId: invitation.id,
      guestName: "Kasun Perera",
      guestEmail: "kasun@example.com",
      attendance: "yes",
      attendeeCount: 2,
      message: "Happy birthday in advance!",
    }),
  });
  assert.equal(rsvpRes.status, 201);

  // Admin exports RSVP CSV
  const csvRes = await fetch(`${BASE_URL}/api/admin/rsvps/export?invitationId=${invitation.id}`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(csvRes.status, 200);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes("Kasun Perera"));

  // Admin unpublishes invitation -> /i/[slug] returns 404
  const unpubRes = await fetch(`${BASE_URL}/api/admin/invitations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: adminCookie,
    },
    body: JSON.stringify({
      ...invitation,
      status: "unpublished",
    }),
  });
  assert.equal(unpubRes.status, 201);
  const afterUnpub = await fetch(`${BASE_URL}/i/${customSlug}`);
  assert.equal(afterUnpub.status, 404);
});
