/*
 * MASTERVICE AUTOSHOP: SITE SETTINGS
 * Change a value here and every page updates.
 * Leave a value "" and the site shows "Coming soon" (or hides that button).
 */
window.SITE = {
  name: "Mastervice Autoshop",

  // Main "Call" button. Shown as written; the dialled number is built from the digits.
  phone: { show: "0966-277-7677", dial: "+639662777677" },

  // Other numbers, listed under the main one. 0908 is the number printed on the shop's logo.
  otherPhones: [
    { show: "0908-814-5660", dial: "+639088145660" },
    { show: "0948-400-9860", dial: "+639484009860" },
    { show: "0945-396-7696", dial: "+639453967696" },
  ],

  email: "isabangautoshop.mastervice@gmail.com",

  // TODO: replace with the page's real address, e.g. https://www.facebook.com/mastervice.autoshop
  // Until then this opens a Facebook search for the shop.
  facebook: "https://www.facebook.com/search/top?q=Mastervice%20Autoshop",

  // Opening hours, Philippine time. Days: 0 = Sunday … 6 = Saturday.
  hours: { days: [1, 2, 3, 4, 5, 6], open: 8, close: 17, walkInFrom: 13 },

  branches: {
    lucena: {
      directions: "https://www.google.com/maps/dir/?api=1&destination=13.9294197,121.5774225",
      embed: "https://maps.google.com/maps?q=13.9294197,121.5774225&z=16&output=embed",
    },
    lopez: {
      // No exact pin yet: this points to the barangay. Swap in the shop's own pin when we have it.
      directions: "https://www.google.com/maps/dir/?api=1&destination=Manguisian,+Lopez,+Quezon",
      embed: "https://maps.google.com/maps?q=Manguisian,+Lopez,+Quezon&z=14&output=embed",
    },
  },
};
