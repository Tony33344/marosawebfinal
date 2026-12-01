// Croatian translations for keys missing from hr.ts — same coverage as slExtra.
export const hrExtra = {
  contact: {
    errorSubmitting: 'Došlo je do pogreške pri slanju obrasca. Molimo pokušajte ponovno.'
  },
  checkout: {
    errors: {
      invalidPostalCode: 'Unesite valjani 4-znamenkasti poštanski broj.',
      invalidShipping: 'Provjerite svoje podatke za dostavu.'
    },
    giftRecipient: {
      title: 'Pošalji poklon prijatelju',
      useAlternateAddress: 'Pošalji poklon izravno mom prijatelju',
      alternateAddressSelected: 'Vaš poklon bit će poslan izravno vašem prijatelju na adresu koju navedete u nastavku.',
      useAlternateAddressHint: 'Odaberite ovu opciju za slanje poklona izravno prijatelju. Inače će biti dostavljen na vašu adresu.'
    },
    giftProducts: {
      fetchError: 'Učitavanje poklon proizvoda nije uspjelo'
    },
    manualCompleteNeeded: 'Čini se da automatski postupak traje dulje od očekivanog.',
    manuallyCompleteOrder: 'Dovrši narudžbu ručno',
    giftOptions: {
      fetchError: 'Učitavanje poklon opcija nije uspjelo',
      loading: 'Učitavanje poklon opcija...',
      title: 'Poklon opcije',
      description: 'Učinite svoju narudžbu posebnom s našim poklon opcijama',
      none: 'Bez poklon pakiranja',
      message: 'Dodaj osobnu poruku',
      messagePlaceholder: 'Vaša osobna poruka...'
    },
    paymentProcessingError: 'Pogreška pri obradi plaćanja',
    paymentNotCompleted: 'Plaćanje nije dovršeno. Status: {{status}}',
    giftDeliveryAddress: 'Adresa za dostavu poklona',
    useGiftAddress: 'Pošalji poklon na drugu adresu',
    giftAddressDescription: 'Ako želite poslati poklon izravno primatelju, unesite njegovu adresu.',
    giftRecipientName: 'Ime primatelja poklona',
    giftRecipientNamePlaceholder: 'Puno ime primatelja poklona',
    giftRecipientAddress: 'Adresa primatelja poklona',
    giftRecipientAddressPlaceholder: 'Ulica i kućni broj primatelja poklona',
    paymentConfirmedNotice: 'Vaše plaćanje je uspjelo!',
    tempOrderEmail: 'Uskoro ćete primiti e-poštu s potvrdom i pojedinostima narudžbe.'
  },
  recommendations: {
    forYou: 'Preporučeno za vas'
  },
  recipes: {
    notFound: 'Recept nije pronađen',
    loading: 'Učitavanje recepta...',
    chefInfo: 'O kuharu'
  },
  cart: {
    fetchError: 'Nije moguće učitati pojedinosti košarice.'
  },
  bundles: {
    title: 'Kupite u paketu i uštedite',
    added: 'Dodano u košaricu!',
    addToCart: 'Dodaj paket u košaricu'
  },
  loyalty: {
    yourPoints: 'Vaši bodovi',
    yourBenefits: 'Vaše pogodnosti',
    multiplierExplanation: 'Za svaki potrošeni euro dobivate {{multiplier}}x bodova'
  },
  gifts: {
    viewPackage: 'Pogledaj poklon paket',
    loadingProducts: 'Učitavanje uključenih proizvoda...',
    maxProductsReached: 'Dosegnut je najveći dopušteni broj proizvoda u ovom paketu.'
  },
  orders: {
    fetchError: 'Pogreška pri učitavanju pojedinosti narudžbe',
    error: 'Pogreška',
    notFound: 'Narudžba nije pronađena',
    shippingAddress: 'Adresa za dostavu',
    noOrders: 'Još nemate narudžbi.',
    viewGiftContents: 'Pogledaj sadržaj poklona',
    giftContents: 'Sadržaj poklona',
    noProducts: 'Nema proizvoda u poklonu',
    noItems: 'Za ovu narudžbu nema pronađenih stavki.'
  },
  newsletter: {
    unsubscribe: {
      error: 'Pogreška',
      loading: 'Obrada vašeg zahtjeva...',
      successMessage: 'Uspješno ste se odjavili s naših novosti.',
      errorMessage: 'Došlo je do problema pri obradi vašeg zahtjeva.'
    },
    preferences: {
      error: 'Došlo je do pogreške pri ažuriranju vaših postavki',
      intro: 'U nastavku možete ažurirati svoje postavke novosti ili se potpuno odjaviti.'
    }
  }
};
