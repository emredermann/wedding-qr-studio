/**
 * Photographs on the landing page and in its app screenshots: openly licensed
 * Wikimedia Commons files picked from the Hallmark photo library
 * (github.com/Nutlope/hallmark). CC BY and CC BY-SA require the credit, which
 * the landing footer shows. Sources: scripts/landing-shots/photos.
 */
export interface PhotoCredit {
  file: string;
  author: string;
  license: string;
  page: string;
}

export const LANDING_PHOTOS: PhotoCredit[] = [
  { file: "00.jpg", author: "Basile Morin", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Restaurant_room_of_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg" },
  { file: "01.jpg", author: "Martin Falbisoner", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Fireworks_over_Ponte_Vecchio.JPG" },
  { file: "02.jpg", author: "Fabio Ingrosso", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Wine_being_poured_into_a_glass.jpg" },
  { file: "03.jpg", author: "Jorge Royan", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Paris_-_A_waiter_lighting_candles_in_a_bar_-_3418.jpg" },
  { file: "04.jpg", author: "Shixart1985", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Energetic_guitarist_performs_on_stage_during_a_lively_music_festival_at_night,_surrounded_by_vibrant_lights_and_excited_fans.jpg" },
  { file: "05.jpg", author: "Basile Morin", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:White_tablecloth_on_restaurant_table_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg" },
  { file: "07.jpg", author: "Edsel Little", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Aldea_dessert_plating.jpg" },
  { file: "08.jpg", author: "direct2Florist", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Florist_working_on_a_bouquet_of_flowers.jpg" },
  { file: "09.jpg", author: "Philippe Moret", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Fireworks_lugano_2011-2.jpg" },
  { file: "10.jpg", author: "Matti Blume", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Wiki_Loves_Cocktails_at_WikiCon_2017,_2017_(1Y7A1492).jpg" },
  { file: "12.jpg", author: "Bhullargraphic", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Close-up_of_red_wine_being_poured_into_a_glass_with_a_blurred_outdoor_backdrop.jpg" },
  { file: "13.jpg", author: "W.carter", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Candle_light_projected_through_a_glass_orb.jpg" },
  { file: "14.jpg", author: "Superbass", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:2018-12-20-Turkish_pastry_with_cream_filling-1253.jpg" },
  { file: "15.jpg", author: "Petar Milošević", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Oriental_hanging_lanterns._Souk_Haddadine,_Marrakech_Medina,_Morocco.jpg" },
  { file: "16.jpg", author: "kallerna", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Restaurant_N%C3%A4sinneula.jpg" },
];

export const landingPhoto = (file: string) => `/landing/photos/${file}`;
