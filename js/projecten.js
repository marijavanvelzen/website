/* ==========================================================================
   Marija van Velzen - projecten.js

   Alle projecten staan in dit ene lijstje. De homepagina en de pagina's
   Kalligrafie, Letterschilderingen en Logo's vullen zichzelf hiermee.

   Per project:
   - titel:     de naam onder de foto
   - categorie: "kalligrafie", "letterschilderingen" of "logos"
   - fotos:     bestandsnamen in de map images; de eerste is de hoofdfoto,
                de rest zie je door te swipen als je het project opent
   - opHome:    true = ook in de carrousel op de homepagina

   De volgorde hier is de volgorde op de site.
   ========================================================================== */

const PROJECTEN = [

  /* Letterschilderingen
     ------------------------------------------------------------------------ */

  {
    titel: "Ik ben de Weg",
    categorie: "letterschilderingen",
    fotos: ["ik-ben-de-weg-1.jpg", "ik-ben-de-weg-2.jpg"],
    opHome: true
  },
  {
    titel: "Kris",
    categorie: "letterschilderingen",
    fotos: ["kris.jpg"],
    opHome: true
  },
  {
    titel: "Huisnummer 33",
    categorie: "letterschilderingen",
    fotos: ["huisnummer-33-1.jpg", "huisnummer-33-2.jpg", "huisnummer-33-3.jpg"],
    opHome: true
  },
  {
    titel: "Modern Lettering",
    categorie: "letterschilderingen",
    fotos: ["modern-lettering-1.jpg", "modern-lettering-2.jpg"],
    opHome: true
  },
  {
    titel: "R op tegel",
    categorie: "letterschilderingen",
    fotos: ["r-tegel.jpg"],
    opHome: false
  },
  {
    titel: "Atelier",
    categorie: "letterschilderingen",
    fotos: ["atelier-1.jpg", "atelier-2.jpg"],
    opHome: true
  },


  /* Kalligrafie
     ------------------------------------------------------------------------ */

  {
    titel: "Blessed",
    categorie: "kalligrafie",
    fotos: ["blessed-1.jpg", "blessed-2.jpg"],
    opHome: true
  },
  {
    titel: "Alfabet",
    categorie: "kalligrafie",
    fotos: ["alfabet-1.jpg", "alfabet-2.jpg", "alfabet-3.jpg", "alfabet-4.jpg"],
    opHome: true
  },
  {
    titel: "Love",
    categorie: "kalligrafie",
    fotos: ["love.jpg"],
    opHome: true
  },
  {
    titel: "Bach",
    categorie: "kalligrafie",
    fotos: ["bach.jpg"],
    opHome: true
  },
  {
    titel: "Oefenblad textura",
    categorie: "kalligrafie",
    fotos: ["oefenblad-textura.jpg"],
    opHome: false
  },


  /* Logo's
     ------------------------------------------------------------------------ */

];
