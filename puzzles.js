// Data + pure logic. Works as a browser global (YD) and as a node module.
(function (root) {
  const E = (year, event, fact) => ({ year, event, fact });
  const EVENTS = [
    E(1405, "Admiral Zheng He sets out on the first of his great treasure-fleet voyages from Ming China.", "His fleets of huge ships sailed as far as India, Arabia and East Africa."),
    E(1453, "Constantinople falls to the Ottoman army, ending the Byzantine Empire.", "Sultan Mehmed II took the city, which became Istanbul."),
    E(1492, "Columbus's expedition first reaches the Caribbean islands.", "He landed in the Bahamas, opening lasting contact between Europe and the Americas."),
    E(1498, "Vasco da Gama's fleet reaches India by sea from Europe.", "He landed at Calicut after sailing around Africa."),
    E(1517, "Martin Luther publishes his Ninety-Five Theses, sparking the Protestant Reformation.", "The theses challenged the sale of indulgences by the Church."),
    E(1519, "Magellan's fleet leaves Spain on the voyage that would first sail around the world.", "Only one of the five ships completed the trip, under Elcano."),
    E(1521, "Spanish forces under Cortes capture the Aztec capital Tenochtitlan.", "The city stood where Mexico City is today."),
    E(1543, "Copernicus publishes his book placing the Sun at the centre of the universe.", "De revolutionibus challenged the Earth-centred view of the cosmos."),
    E(1588, "The Spanish Armada is defeated after trying to invade England.", "Fire ships, English guns and bad storms wrecked the fleet."),
    E(1602, "The Dutch East India Company is founded, often called the first big public company.", "It issued shares that could be traded on the Amsterdam exchange."),
    E(1607, "Jamestown is founded as the first lasting English settlement in North America.", "It was set up in Virginia by the Virginia Company."),
    E(1620, "The Mayflower reaches Cape Cod carrying English settlers to the New World.", "The settlers founded Plymouth Colony in Massachusetts."),
    E(1666, "A fire that began in a bakery on Pudding Lane destroys much of London.", "It burned for days and destroyed around 13,000 houses and old St Paul's."),
    E(1687, "Isaac Newton publishes the Principia, setting out his laws of motion and gravity.", "It laid the foundation of classical physics."),
    E(1755, "A huge earthquake, tsunami and fires devastate Lisbon on All Saints' Day.", "It shook European thinking about nature and religion."),
    E(1776, "Thirteen American colonies adopt a Declaration of Independence from Britain.", "It was approved by Congress on July 4."),
    E(1783, "The Montgolfier brothers send the first crewed hot-air balloon flight over Paris.", "The passengers were Pilatre de Rozier and the Marquis d'Arlandes."),
    E(1789, "A crowd storms the Bastille in Paris, a flashpoint of the French Revolution.", "July 14 is still France's national day."),
    E(1799, "French soldiers find the Rosetta Stone in Egypt.", "Its three scripts later let scholars decipher Egyptian hieroglyphs."),
    E(1804, "Haiti declares independence, becoming the first nation founded by formerly enslaved people.", "It had been the French colony of Saint-Domingue."),
    E(1812, "Napoleon's huge army invades Russia and later retreats in disaster.", "Cold, hunger and disease destroyed most of the Grande Armee."),
    E(1815, "Napoleon is finally beaten at the Battle of Waterloo in Belgium.", "Wellington and Blucher's armies defeated him."),
    E(1837, "Victoria becomes queen of the United Kingdom at age 18.", "Her reign lasted over 63 years."),
    E(1851, "The Great Exhibition opens in the Crystal Palace in London.", "It showed off industry and invention from around the world."),
    E(1853, "US Commodore Perry's warships arrive in Japan, pressing it to open to trade.", "It ended over two centuries of Japanese seclusion."),
    E(1859, "Charles Darwin publishes On the Origin of Species.", "It set out his theory of evolution by natural selection."),
    E(1861, "The American Civil War begins with the attack on Fort Sumter.", "The war lasted four years."),
    E(1868, "Japan's Meiji Restoration returns power to the emperor and begins rapid modernisation.", "It ended the rule of the shoguns."),
    E(1869, "The Suez Canal opens, linking the Mediterranean and the Red Sea.", "It cut the sea route between Europe and Asia dramatically."),
    E(1876, "Alexander Graham Bell is granted a patent for the telephone.", "The first call is said to have been to his assistant in the next room."),
    E(1883, "The volcano Krakatoa erupts, in one of the loudest sounds in recorded history.", "The blasts were heard thousands of kilometres away."),
    E(1886, "The Statue of Liberty is dedicated in New York Harbor.", "It was a gift from France."),
    E(1889, "The Eiffel Tower is completed for the Paris World's Fair.", "It was the world's tallest structure for decades."),
    E(1895, "The Lumiere brothers hold the first public paid film screening in Paris.", "It is often seen as the birth of cinema."),
    E(1896, "The first modern Olympic Games are held in Athens.", "Athletes from 14 nations took part."),
    E(1903, "The Wright brothers make the first powered, controlled airplane flights.", "The first flight at Kitty Hawk lasted 12 seconds."),
    E(1908, "Ford begins selling the Model T, a car ordinary families could afford.", "Mass production later made it cheaper still."),
    E(1911, "Roald Amundsen's team becomes the first to reach the South Pole.", "Scott's British team arrived about a month later."),
    E(1912, "The RMS Titanic hits an iceberg and sinks on her maiden voyage.", "More than 1,500 people died."),
    E(1914, "The First World War begins in Europe.", "It followed the assassination of Archduke Franz Ferdinand in Sarajevo."),
    E(1918, "An armistice ends the fighting of the First World War.", "It took effect on the eleventh hour of the eleventh day of the eleventh month."),
    E(1922, "Howard Carter discovers the tomb of Tutankhamun in Egypt's Valley of the Kings.", "The tomb was found almost intact."),
    E(1927, "Charles Lindbergh flies solo non-stop across the Atlantic from New York to Paris.", "His plane was called the Spirit of St. Louis."),
    E(1928, "Alexander Fleming notices a mould that kills bacteria, leading to penicillin.", "It became the first widely used antibiotic."),
    E(1929, "The Wall Street stock market crashes, helping to trigger the Great Depression.", "Black Tuesday was in late October."),
    E(1930, "The first football World Cup is played, hosted by Uruguay.", "Uruguay also won the tournament."),
    E(1937, "The airship Hindenburg bursts into flames while landing in New Jersey.", "It ended the age of passenger airships."),
    E(1939, "The Second World War begins in Europe.", "Germany invaded Poland on September 1."),
    E(1945, "The Second World War ends after Japan's surrender.", "Germany had surrendered a few months earlier."),
    E(1947, "India gains independence from British rule and is divided into two countries.", "Independence came on August 15."),
    E(1953, "Edmund Hillary and Tenzing Norgay reach the summit of Mount Everest.", "It was the first confirmed ascent of the world's highest peak."),
    E(1957, "The Soviet Union launches Sputnik 1, the first artificial satellite.", "It kicked off the space race."),
    E(1961, "Yuri Gagarin becomes the first human to travel into space.", "His orbit around Earth lasted about 108 minutes."),
    E(1969, "Neil Armstrong and Buzz Aldrin become the first people to walk on the Moon.", "They landed in Apollo 11's lunar module Eagle."),
    E(1975, "Microsoft is founded in Albuquerque, New Mexico.", "Its first product was a version of the BASIC language for the Altair 8800 home computer."),
    E(1977, "The first Star Wars film opens in cinemas.", "It became a landmark of modern blockbuster film."),
    E(1980, "The arcade game Pac-Man is released in Japan.", "It became one of the best-known video games ever."),
    E(1985, "Nintendo releases Super Mario Bros. in Japan.", "It helped revive the home video game industry."),
    E(1986, "A reactor explodes at the Chernobyl nuclear plant in Ukraine.", "It was the worst nuclear power accident in history."),
    E(1989, "The Berlin Wall is opened and the city's people begin to cross freely.", "It had divided East and West Berlin since 1961."),
    E(1990, "Nelson Mandela is released from prison in South Africa.", "He had been jailed for 27 years."),
    E(1994, "The Channel Tunnel opens, linking England and France by rail.", "It runs beneath the English Channel."),
    E(1998, "Google is founded by two Stanford students.", "It began as a research project on ranking web pages."),
    E(2001, "Wikipedia goes online as a free encyclopedia anyone can edit.", "It has grown to millions of articles in many languages."),
    E(2004, "Facebook launches from a Harvard dormitory.", "It was first open only to college students."),
    E(2007, "Apple unveils the first iPhone.", "It combined a phone, music player and internet device."),
  ];

  // score: 100 for exact, loses 2 per year off, floor 0
  const score = (guess, year) => Math.max(0, Math.round(100 - Math.abs(guess - year) * 2));

  // mulberry32 PRNG
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Days since 1970-01-01 (UTC) for a Date.
  const epochDay = (d) => Math.floor(d.getTime() / 86400000);
  const START = Date.UTC(2026, 11, 7) / 86400000;
  const dayNumber = (d) => epochDay(d) - START + 1;

  // 5 events per day; each "pass" is a seeded shuffle, so no repeats until the list is used up.
  function pickDaily(d, list) {
    list = list || EVENTS;
    const perPass = Math.floor(list.length / 5);
    const k = epochDay(d) - START;
    const pass = Math.floor(k / perPass);
    const within = ((k % perPass) + perPass) % perPass;
    const r = rng(pass * 7919 + 12345);
    const idx = list.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx.slice(within * 5, within * 5 + 5).map((i) => list[i]);
  }

  const api = { EVENTS, score, pickDaily, dayNumber, epochDay };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.YD = api;
})(typeof window !== "undefined" ? window : globalThis);
