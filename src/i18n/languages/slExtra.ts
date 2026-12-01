// Customer-facing Slovenian translations for keys that were missing from
// sl.ts and previously rendered their hardcoded English fallback text.
// Deep-merged into the main slovenian object in sl.ts.
export const slExtra = {
  contact: {
    errorSubmitting: 'Prišlo je do napake pri pošiljanju obrazca. Prosimo, poskusite znova.'
  },
  checkout: {
    errors: {
      invalidPostalCode: 'Vnesite veljavno 4-mestno poštno številko.',
      invalidShipping: 'Preverite podatke za dostavo.'
    },
    giftRecipient: {
      title: 'Pošlji darilo prijatelju',
      useAlternateAddress: 'Pošlji darilo neposredno prijatelju',
      alternateAddressSelected: 'Darilo bo poslano neposredno vašemu prijatelju na naslov, ki ga navedete spodaj.',
      useAlternateAddressHint: 'Izberite to možnost, če želite darilo poslati neposredno prijatelju. V nasprotnem primeru bo dostavljeno na vaš naslov.'
    },
    giftProducts: {
      fetchError: 'Napaka pri nalaganju darilnih izdelkov'
    },
    manualCompleteNeeded: 'Zdi se, da samodejni postopek traja dlje kot pričakovano.',
    manuallyCompleteOrder: 'Zaključi naročilo ročno',
    giftOptions: {
      fetchError: 'Napaka pri nalaganju darilnih možnosti',
      loading: 'Nalaganje darilnih možnosti...',
      title: 'Darilne možnosti',
      description: 'Naredite svoje naročilo posebno z našimi darilnimi možnostmi',
      none: 'Brez darilne embalaže',
      message: 'Dodaj osebno sporočilo',
      messagePlaceholder: 'Vaše osebno sporočilo...'
    },
    paymentProcessingError: 'Napaka pri obdelavi plačila',
    paymentNotCompleted: 'Plačilo ni dokončano. Status: {{status}}',
    giftDeliveryAddress: 'Naslov za dostavo darila',
    backToCart: 'Nazaj v košarico',
    useGiftAddress: 'Pošlji darilo na drug naslov',
    giftAddressDescription: 'Če želite darilo poslati neposredno prejemniku, vnesite njegov naslov.',
    giftRecipientName: 'Ime prejemnika darila',
    giftRecipientNamePlaceholder: 'Polno ime prejemnika darila',
    giftRecipientAddress: 'Naslov prejemnika darila',
    giftRecipientAddressPlaceholder: 'Ulica in hišna številka prejemnika darila',
    paymentConfirmedNotice: 'Vaše plačilo je bilo uspešno!',
    tempOrderEmail: 'Kmalu boste prejeli potrditveno e-pošto s podrobnostmi naročila.'
  },
  recommendations: {
    forYou: 'Priporočeno za vas'
  },
  recipes: {
    notFound: 'Recept ni najden',
    loading: 'Nalaganje recepta...',
    chefInfo: 'O kuharju'
  },
  cart: {
    fetchError: 'Podrobnosti košarice ni bilo mogoče naložiti.'
  },
  bundles: {
    title: 'Kupite v paketu in prihranite',
    added: 'Dodano v košarico!',
    addToCart: 'Dodaj paket v košarico'
  },
  loyalty: {
    yourPoints: 'Vaše točke',
    yourBenefits: 'Vaše ugodnosti',
    multiplierExplanation: 'Za vsak porabljen evro prejmete {{multiplier}}x točk'
  },
  gifts: {
    viewPackage: 'Ogled darilnega paketa',
    loadingProducts: 'Nalaganje vključenih izdelkov...',
    maxProductsReached: 'Doseženo je največje dovoljeno število izdelkov v tem paketu.'
  },
  orders: {
    fetchError: 'Napaka pri nalaganju podrobnosti naročila',
    error: 'Napaka',
    notFound: 'Naročilo ni najdeno',
    shippingAddress: 'Naslov za dostavo',
    noOrders: 'Še nimate nobenega naročila.',
    viewGiftContents: 'Pokaži vsebino darila',
    giftContents: 'Vsebina darila',
    noProducts: 'V darilu ni izdelkov',
    noItems: 'Za to naročilo ni najdenih postavk.'
  },
  newsletter: {
    unsubscribe: {
      error: 'Napaka',
      loading: 'Obdelava zahteve...',
      successMessage: 'Uspešno ste se odjavili od naših novic.',
      errorMessage: 'Pri obdelavi vaše zahteve je prišlo do težave.'
    },
    preferences: {
      error: 'Pri posodabljanju nastavitev je prišlo do napake',
      intro: 'Spodaj lahko posodobite svoje nastavitve novic ali se v celoti odjavite.'
    }
  }
};
