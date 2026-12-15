// Spelets innehåll: hjälteklasser, områden, uppdrag, utrustning, berättelser, gåvor och gillets uppgraderingar.
// All text är par [engelska, svenska]; övriga språk i js/i18n/<id>.js med engelskan som nyckel.

// ---------- hjälteklasser ----------
// base = grundstyrka, reg = området som öppnar klassen, kinds = uppdragstyper klassen är bra på
export const CLASSES = {
  knight: { name: ['Knight', 'Riddare'], base: 6, reg: 0, kinds: ['beast', 'escort', 'sea'], trait: ['Brave, loud, helmet two sizes too big.', 'Modig, högljudd, hjälmen två nummer för stor.'] },
  witch: { name: ['Witch', 'Häxa'], base: 6, reg: 0, kinds: ['ghost', 'fire', 'fetch'], trait: ['Sleepy, wise, patchwork cloak.', 'Sömnig, klok, mantel av lapptäcke.'] },
  thief: { name: ['Thief', 'Tjuv'], base: 5, reg: 0, kinds: ['sneak', 'hunt', 'fetch'], trait: ['Quick hands, kind heart, big hood.', 'Snabba händer, gott hjärta, stor luva.'] },
  archer: { name: ['Archer', 'Bågskytt'], base: 6, reg: 1, kinds: ['hunt', 'beast'], trait: ['Never misses, often whistles.', 'Missar aldrig, visslar ofta.'] },
  priest: { name: ['Tide Priest', 'Tidvattenspräst'], base: 6, reg: 2, kinds: ['sea', 'ghost', 'escort'], trait: ['Calms storms and grumpy sailors.', 'Lugnar stormar och sura sjömän.'] },
  smith: { name: ['Ember Smith', 'Glödsmed'], base: 8, reg: 3, kinds: ['fire', 'beast'], trait: ['Hits hard, hums softly.', 'Slår hårt, nynnar mjukt.'] },
};
export const CLS_ORDER = ['knight', 'witch', 'thief', 'archer', 'priest', 'smith'];

// ---------- områden (öppnas av gillets rykte) ----------
export const REGIONS = [
  { id: 'vale', name: ['Bramble Vale', 'Björnbärsdalen'], rep: 0, music: 'vale' },
  { id: 'mist', name: ['Mistwood', 'Dimskogen'], rep: 20, music: 'mistwood' },
  { id: 'salt', name: ['Saltcoast', 'Saltkusten'], rep: 60, music: 'saltcoast' },
  { id: 'ash', name: ['Ashpeaks', 'Askbergen'], rep: 150, music: 'ashpeaks' },
];

// ---------- uppdrag per område: [titel, typ, uppdragsgivare] ----------
export const CLIENTS = {
  farmer: ['a farmer', 'en bonde'], miller: ['the miller', 'mjölnaren'], baker: ['the baker', 'bagaren'], priest: ['a priest', 'en präst'],
  sailor: ['a sailor', 'en sjöman'], mayor: ['the mayor', 'borgmästaren'], granny: ['a grandmother', 'en farmor'], kid: ['a brave child', 'ett modigt barn'],
  keeper: ['the lighthouse keeper', 'fyrvaktaren'], fisher: ['a fisher', 'en fiskare'], miner: ['a miner', 'en gruvarbetare'], hermit: ['a hermit', 'en eremit'],
};
export const QUESTS = [
  // Bramble Vale
  [['Wolves in the Barn', 'Vargar i ladan'], 'beast', 'farmer', 0],
  [['The Runaway Goat', 'Geten som rymde'], 'hunt', 'farmer', 0],
  [['Rats in the Mill', 'Råttor i kvarnen'], 'beast', 'miller', 0],
  [['A Ghost in the Bakery', 'Ett spöke i bageriet'], 'ghost', 'baker', 0],
  [['Find the Lost Ring', 'Hitta den borttappade ringen'], 'fetch', 'granny', 0],
  [['Guard the Market Cart', 'Vakta marknadsvagnen'], 'escort', 'mayor', 0],
  [['The Locked Cellar', 'Den låsta källaren'], 'sneak', 'baker', 0],
  [['Bees in the Belfry', 'Bin i klocktornet'], 'hunt', 'priest', 0],
  [['A Bonfire Gone Wild', 'En brasa som skenat'], 'fire', 'farmer', 0],
  [['The Scarecrow Walks', 'Fågelskrämman går'], 'ghost', 'kid', 0],
  // Mistwood
  [['Lights in the Mist', 'Ljus i dimman'], 'ghost', 'hermit', 1],
  [['The Talking Owl', 'Ugglan som pratar'], 'fetch', 'kid', 1],
  [['Boar at the Bridge', 'Vildsvin vid bron'], 'beast', 'farmer', 1],
  [['Stolen Mushrooms', 'Stulna svampar'], 'sneak', 'granny', 1],
  [['The Lost Woodcutter', 'Den vilsna vedhuggaren'], 'escort', 'miller', 1],
  [['Crows Took the Crown', 'Kråkorna tog kronan'], 'hunt', 'mayor', 1],
  [['A Witch-Light Fire', 'En irrbloss-brand'], 'fire', 'hermit', 1],
  [['Moss Troll Toll', 'Mosstrollets bro'], 'beast', 'priest', 1],
  [['The Whispering Well', 'Brunnen som viskar'], 'ghost', 'granny', 1],
  [['Herbs for the Healer', 'Örter till läkaren'], 'fetch', 'priest', 1],
  // Saltcoast
  [['Ghost in the Lighthouse', 'Spöke i fyren'], 'ghost', 'keeper', 2],
  [['Crab Trouble', 'Krabbtrubbel'], 'beast', 'fisher', 2],
  [['Smugglers in the Cove', 'Smugglare i viken'], 'sneak', 'sailor', 2],
  [['The Missing Fishing Boat', 'Den försvunna fiskebåten'], 'sea', 'fisher', 2],
  [['Gulls Stole the Map', 'Måsarna stal kartan'], 'hunt', 'sailor', 2],
  [['Storm at the Harbour', 'Storm i hamnen'], 'sea', 'keeper', 2],
  [['The Sea Witch’s Kettle', 'Havshäxans kittel'], 'fire', 'fisher', 2],
  [['Escort the Pearl Merchant', 'Följ pärlhandlaren'], 'escort', 'mayor', 2],
  [['A Song from the Waves', 'En sång från vågorna'], 'ghost', 'sailor', 2],
  [['Barnacle Beast', 'Havstulpanbesten'], 'beast', 'keeper', 2],
  // Ashpeaks
  [['Dragon Egg?!', 'Drakägg?!'], 'fire', 'miner', 3],
  [['The Lava Golem', 'Lavagolemen'], 'beast', 'miner', 3],
  [['Ash Wolves', 'Askvargar'], 'beast', 'hermit', 3],
  [['Lost in the Mine', 'Vilse i gruvan'], 'escort', 'miner', 3],
  [['The Ember Vault', 'Glödvalvet'], 'sneak', 'mayor', 3],
  [['Fire Birds', 'Eldfåglar'], 'hunt', 'hermit', 3],
  [['The Smoking Peak', 'Det rykande berget'], 'fire', 'priest', 3],
  [['Echoes in the Caldera', 'Ekon i kratern'], 'ghost', 'miner', 3],
];

// veckouppdraget: en berättelse i tre delar, en per vecka (turvis)
export const CHAINS = [
  { name: ['The Lighthouse Keeper’s Cat', 'Fyrvaktarens katt'], kind: 'fetch', parts: [['Who saw the cat?', 'Vem såg katten?'], ['Tracks on the cliffs', 'Spår på klipporna'], ['Home before the storm', 'Hem före stormen']] },
  { name: ['The Mayor’s Missing Hat', 'Borgmästarens försvunna hatt'], kind: 'sneak', parts: [['A hat-shaped clue', 'En hattformad ledtråd'], ['The crow’s nest', 'Kråkboet'], ['Return the hat in style', 'Lämna tillbaka hatten med stil']] },
  { name: ['The Midnight Bell', 'Midnattsklockan'], kind: 'ghost', parts: [['Who rings at midnight?', 'Vem ringer vid midnatt?'], ['The bell ringer’s diary', 'Klockringarens dagbok'], ['A song to rest the ghost', 'En sång som söver spöket']] },
  { name: ['The Great Cheese Wheel', 'Det stora osthjulet'], kind: 'escort', parts: [['Load the cart', 'Lasta vagnen'], ['Down the hill (carefully)', 'Nerför backen (försiktigt)'], ['The Cheese Fair', 'Ostmarknaden']] },
];

// ---------- utrustning: plats w (vapen), a (rustning), t (amulett). tier = område ----------
export const ITEMS = [
  // tier 0
  { id: 'w0a', s: 'w', t: 0, p: 2, n: ['Wooden Sword', 'Träsvärd'] }, { id: 'w0b', s: 'w', t: 0, p: 3, n: ['Pitchfork', 'Höggaffel'] }, { id: 'w0c', s: 'w', t: 0, p: 4, n: ['Bent Dagger', 'Böjd dolk'] },
  { id: 'a0a', s: 'a', t: 0, p: 2, n: ['Quilted Vest', 'Vadderad väst'] }, { id: 'a0b', s: 'a', t: 0, p: 3, n: ['Pot Helmet', 'Kastrullhjälm'] }, { id: 'a0c', s: 'a', t: 0, p: 4, n: ['Leather Jerkin', 'Läderjacka'] },
  { id: 't0a', s: 't', t: 0, p: 2, n: ['Lucky Acorn', 'Turekollon'] }, { id: 't0b', s: 't', t: 0, p: 3, n: ['Bramble Charm', 'Björnbärsberlock'] }, { id: 't0c', s: 't', t: 0, p: 4, n: ['Grandma’s Scarf', 'Farmors halsduk'] },
  // tier 1
  { id: 'w1a', s: 'w', t: 1, p: 5, n: ['Oak Staff', 'Ekstav'] }, { id: 'w1b', s: 'w', t: 1, p: 6, n: ['Mossy Blade', 'Mossigt svärd'] }, { id: 'w1c', s: 'w', t: 1, p: 8, n: ['Owl-Feather Bow', 'Ugglefjäderbåge'] },
  { id: 'a1a', s: 'a', t: 1, p: 5, n: ['Bark Shield', 'Barksköld'] }, { id: 'a1b', s: 'a', t: 1, p: 6, n: ['Fog Cloak', 'Dimmantel'] }, { id: 'a1c', s: 'a', t: 1, p: 8, n: ['Ranger Mail', 'Jägarbrynja'] },
  { id: 't1a', s: 't', t: 1, p: 5, n: ['Glow Mushroom', 'Lyssvamp'] }, { id: 't1b', s: 't', t: 1, p: 6, n: ['Owl Pendant', 'Uggleberlock'] }, { id: 't1c', s: 't', t: 1, p: 8, n: ['Moonstone', 'Månsten'] },
  // tier 2
  { id: 'w2a', s: 'w', t: 2, p: 9, n: ['Harpoon', 'Harpun'] }, { id: 'w2b', s: 'w', t: 2, p: 11, n: ['Coral Wand', 'Korallstav'] }, { id: 'w2c', s: 'w', t: 2, p: 13, n: ['Captain’s Cutlass', 'Kaptenens sabel'] },
  { id: 'a2a', s: 'a', t: 2, p: 9, n: ['Oilskin Coat', 'Oljerock'] }, { id: 'a2b', s: 'a', t: 2, p: 11, n: ['Shell Armour', 'Snäckrustning'] }, { id: 'a2c', s: 'a', t: 2, p: 13, n: ['Tide Plate', 'Tidvattenpansar'] },
  { id: 't2a', s: 't', t: 2, p: 9, n: ['Sea Glass', 'Havsglas'] }, { id: 't2b', s: 't', t: 2, p: 11, n: ['Pearl Ring', 'Pärlring'] }, { id: 't2c', s: 't', t: 2, p: 13, n: ['Compass of Home', 'Hemkompassen'] },
  // tier 3
  { id: 'w3a', s: 'w', t: 3, p: 14, n: ['Ember Hammer', 'Glödhammare'] }, { id: 'w3b', s: 'w', t: 3, p: 17, n: ['Obsidian Axe', 'Obsidianyxa'] }, { id: 'w3c', s: 'w', t: 3, p: 20, n: ['Dragonbone Bow', 'Drakbensbåge'] },
  { id: 'a3a', s: 'a', t: 3, p: 14, n: ['Ash Mantle', 'Askmantel'] }, { id: 'a3b', s: 'a', t: 3, p: 17, n: ['Magma Mail', 'Magmabrynja'] }, { id: 'a3c', s: 'a', t: 3, p: 20, n: ['Dragon Scale', 'Drakfjäll'] },
  { id: 't3a', s: 't', t: 3, p: 14, n: ['Warm Stone', 'Varm sten'] }, { id: 't3b', s: 't', t: 3, p: 17, n: ['Phoenix Feather', 'Fenixfjäder'] }, { id: 't3c', s: 't', t: 3, p: 20, n: ['Heart of the Peak', 'Bergets hjärta'] },
];
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const SLOTS = { w: ['Weapon', 'Vapen'], a: ['Armour', 'Rustning'], t: ['Charm', 'Amulett'] };

// ---------- berättelserna i loggen. {a} {b} {c} = hjältarnas namn ----------
export const STORIES = {
  great: [
    ['{a} charged in so loudly that the trouble simply ran away. {b} took notes. {c} took the snacks.', '{a} stormade in så högljutt att problemet sprang sin väg. {b} skrev anteckningar. {c} tog matsäcken.'],
    ['{b} fell asleep halfway, which turned out to be the cleverest plan anyone had. Everyone came home rich and rested.', '{b} somnade halvvägs, och det visade sig vara den smartaste planen av alla. Alla kom hem rika och utvilade.'],
    ['{c} found a secret door, {a} found a bigger secret door, and {b} found the treasure behind both.', '{c} hittade en lönndörr, {a} hittade en större lönndörr och {b} hittade skatten bakom båda.'],
    ['It was over before lunch. {a} insists it was over before breakfast.', 'Det var klart före lunch. {a} hävdar att det var klart före frukost.'],
    ['The villagers carried {a} home on their shoulders. {b} and {c} had to walk, and say so often.', 'Byborna bar hem {a} på axlarna. {b} och {c} fick gå, och säger det ofta.'],
    ['{b} cast a spell nobody understood, and somehow it fixed everything. A small parade followed.', '{b} gjorde en trollformel som ingen förstod, och på något sätt löste den allt. Det blev en liten parad.'],
    ['{c} talked the monster into a deal: it leaves, it gets a pie. Everyone wins, especially the pie shop.', '{c} övertalade monstret: det flyttar och får en paj. Alla vinner, särskilt pajbutiken.'],
    ['A perfect job. {a} polished the helmet twice on the way home just to be sure it gleamed.', 'Ett perfekt jobb. {a} putsade hjälmen två gånger på hemvägen, för säkerhets skull.'],
  ],
  ok: [
    ['Job done. {a} lost a boot, {b} found a different boot. Close enough.', 'Uppdraget klart. {a} tappade en stövel, {b} hittade en annan stövel. Nästan samma sak.'],
    ['{c} got the job done while {a} and {b} argued about the map. The map was upside down.', '{c} löste det medan {a} och {b} grälade om kartan. Kartan låg upp och ner.'],
    ['It took longer than planned because {b} had to pet every cat in the village.', 'Det tog längre tid än tänkt, för {b} var tvungen att klappa varje katt i byn.'],
    ['A bit muddy, a bit tired, fully paid. {a} wants a bath and a medal, in that order.', 'Lite leriga, lite trötta, fullt betalda. {a} vill ha ett bad och en medalj, i den ordningen.'],
    ['{a} tripped over the problem, which also solved the problem. Nobody mention it.', '{a} snubblade över problemet, och det löste också problemet. Ingen säger något.'],
    ['The client paid in coins and a slightly squashed cake. {c} has already eaten the cake.', 'Uppdragsgivaren betalade med mynt och en lite tillplattad tårta. {c} har redan ätit tårtan.'],
    ['Nothing went to plan, but everything went fine. {b} calls this “the plan”.', 'Inget gick enligt planen, men allt gick bra. {b} kallar det ”planen”.'],
    ['{a} made a speech, {b} made tea, {c} made it happen.', '{a} höll tal, {b} kokade te, {c} fick det gjort.'],
  ],
  fail: [
    ['They came home early, soaked and grumpy. {a} says the river started it.', 'De kom hem tidigt, genomblöta och sura. {a} säger att det var älvens fel.'],
    ['{b} turned the problem into a frog, then the frog into a bigger problem. Retreat was wise.', '{b} förvandlade problemet till en groda och grodan till ett större problem. Reträtten var klok.'],
    ['{c} got lost, {a} went looking, and {b} went looking for both of them. Nobody found the job.', '{c} gick vilse, {a} gick och letade och {b} letade efter båda. Ingen hittade uppdraget.'],
    ['It was much bigger than the note said. Next time, a stronger party and fewer jokes.', 'Det var mycket större än lappen sa. Nästa gång: en starkare grupp och färre skämt.'],
    ['{a} ran in, ran out, and kept running all the way home. Some bruises, lots of stories.', '{a} sprang in, sprang ut och fortsatte springa hela vägen hem. Några blåmärken, många historier.'],
    ['The client was not pleased, but did give them soup. {b} says the soup was the real reward.', 'Uppdragsgivaren var inte nöjd men bjöd på soppa. {b} säger att soppan var den riktiga belöningen.'],
  ],
};
// korta hemkomstrader (pratbubbla i salen, en per klass)
export const BARKS = {
  knight: [['Victory! Also, my helmet is stuck.', 'Seger! Dessutom sitter hjälmen fast.'], ['Did anyone see me? I was magnificent.', 'Såg någon mig? Jag var storartad.']],
  witch: [['Wake me for supper.', 'Väck mig till kvällsmaten.'], ['I only cursed it a little.', 'Jag förhäxade den bara lite.']],
  thief: [['I found this. Fairly. Mostly.', 'Jag hittade den här. Ärligt. Nästan.'], ['Home! Who moved my chair?', 'Hemma! Vem har flyttat min stol?']],
  archer: [['Bullseye. Twice.', 'Mitt i prick. Två gånger.'], ['The birds send their regards.', 'Fåglarna hälsar.']],
  priest: [['The sea was calm. Mostly thanks to me.', 'Havet var lugnt. Mest tack vare mig.'], ['Peace and salted fish to all.', 'Frid och saltfisk åt alla.']],
  smith: [['Hmm. Needs more hammering.', 'Hmm. Behöver mer hamrande.'], ['Warm in here. Good.', 'Varmt här inne. Bra.']],
};

export const NAMES = ['Bramwell', 'Mopsy', 'Nettle', 'Wick', 'Tansy', 'Rook', 'Fennel', 'Hob', 'Marrow', 'Juniper', 'Clover', 'Bracken', 'Thistle', 'Wren', 'Pim', 'Orla', 'Tobin', 'Sorrel', 'Quill', 'Dunstan', 'Elsa', 'Moss', 'Barley', 'Ivo', 'Petra', 'Fable', 'Gus', 'Nell', 'Otto', 'Saga', 'Rowan', 'Bea', 'Alder', 'Ida', 'Finch', 'Lark', 'Hazel', 'Brin', 'Kit', 'Mabel'];
// startgänget: riddaren, häxan och tjuven från konceptet
export const STARTERS = [
  { cls: 'knight', name: 'Sir Bramwell' }, { cls: 'witch', name: 'Mopsy' }, { cls: 'thief', name: 'Nettle' },
];
export const NICK_A = ['Brave', 'Sleepy', 'Lucky', 'Jolly', 'Clever', 'Quiet', 'Bold', 'Merry', 'Swift', 'Cozy'];
export const NICK_B = ['Badger', 'Otter', 'Fox', 'Heron', 'Toad', 'Owl', 'Hare', 'Stoat', 'Wren', 'Boar'];

// ---------- dagens gåva (sju kort i rad) ----------
export const GIFTS = [
  { gold: 60 }, { potion: 1 }, { gold: 120 }, { horse: 1 }, { gold: 200 }, { potion: 2 }, { gold: 300, chest: 1 },
];

// ---------- gillets uppgraderingar: nivåer med pris ----------
export const UPGRADES = {
  board: { name: ['Bigger Board', 'Större tavla'], desc: ['One more note on the quest board.', 'En lapp till på uppdragstavlan.'], cost: [300, 1200], icon: 'note' },
  stable: { name: ['Stable', 'Stall'], desc: ['Parties travel 10% faster per level.', 'Grupperna reser 10 % snabbare per nivå.'], cost: [250, 900, 2600], icon: 'horse' },
  yard: { name: ['Training Yard', 'Övningsgård'], desc: ['+25% experience per level.', '+25 % erfarenhet per nivå.'], cost: [200, 800, 2400], icon: 'sword' },
  infirmary: { name: ['Infirmary', 'Sjukstuga'], desc: ['Wounds heal twice as fast per level.', 'Sår läker dubbelt så fort per nivå.'], cost: [150, 700], icon: 'potion' },
  barracks: { name: ['Bunk Beds', 'Våningssängar'], desc: ['Room for two more heroes.', 'Plats för två hjältar till.'], cost: [200, 900, 2800], icon: 'bed' },
};
export const UP_ORDER = ['board', 'stable', 'yard', 'barracks', 'infirmary'];
