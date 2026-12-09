/*
 * BAYSIDE DIGITAL — SITE SETTINGS
 * Fill these in and every page updates. Leave a value "" and the site shows "Coming soon".
 */
window.SITE = {
  name: "Bayside Digital",

  whatsapp: {
    number: "", // digits with country code, e.g.: 639171234567 (empty = floating button hidden)
    message: "Hi Bayside Digital, I'd like to ask about a website for my business.",
  },

  // Facebook page: full URL, facebook.com/yourpage or @yourpage
  facebook: "",

  contact: {
    email: "", // where form submissions go (empty = form switched off)
    // Optional: Web3Forms key (https://web3forms.com). If empty, uses FormSubmit.
    web3formsKey: "",
    subject: "New website enquiry through Bayside Digital",
  },

  // Opening film (frames cut from source/v2/opening-v2-4k.mp4)
  // AVIF sets are used where the browser supports AVIF; the WebP sets are the fallback.
  // mobileAvif frames keep only the middle half of the film (mobileAvifCrop), the part a portrait phone shows.
  frames: {
    total: 193,
    desktop: "assets/frames/desktop/f_{n}.webp",
    mobile: "assets/frames/mobile/f_{n}.webp",
    desktopAvif: "assets/frames/desktop-avif/f_{n}.avif",
    mobileAvif: "assets/frames/mobile-avif/f_{n}.avif",
    mobileAvifCrop: 0.5,
  },
};
