const bank=[
['Name a fruit.','apple|banana|orange|strawberry|grape|mango|watermelon|pineapple|peach|pear|kiwi|cherry|lemon|blueberry|raspberry|papaya|guava|durian|lychee|plum'],
['Name a household pet.','dog|cat|fish|hamster|rabbit|bird|guinea pig|turtle|parrot|goldfish|mouse|snake|gerbil|rat|lizard|ferret|chinchilla|gecko'],
['Name a colour.','blue|red|green|yellow|pink|purple|orange|black|white|brown|grey|cyan|violet|turquoise|indigo|magenta|beige|maroon|gold|silver|teal'],
['Name a sport played with a ball.','football|basketball|tennis|baseball|volleyball|golf|cricket|rugby|table tennis|softball|handball|hockey|squash|netball|lacrosse|water polo|bowling|dodgeball'],
['Name something you eat for breakfast.','eggs|toast|cereal|pancakes|bread|oatmeal|bacon|yogurt|fruit|waffles|sausage|croissant|rice|porridge|bagel|sandwich|noodles|beans'],
['Name a country in Europe.','france|germany|italy|spain|united kingdom|greece|portugal|netherlands|sweden|switzerland|poland|norway|ireland|austria|denmark|finland|belgium|ukraine|romania|iceland|czechia|hungary|croatia|serbia|albania|malta|luxembourg|slovakia|slovenia|estonia|latvia|lithuania|bulgaria|belarus|moldova|montenegro|andorra|monaco|san marino|liechtenstein|north macedonia|bosnia and herzegovina'],
['Name a musical instrument.','piano|guitar|drums|violin|flute|trumpet|saxophone|cello|clarinet|ukulele|trombone|harp|bass|recorder|keyboard|oboe|tuba|viola|bassoon|accordion|xylophone|harmonica'],
['Name something you find in a classroom.','desk|chair|whiteboard|pencil|book|teacher|pen|student|table|computer|eraser|ruler|paper|blackboard|clock|notebook|projector|backpack|marker'],
['Name a mode of transport.','car|bus|train|plane|bicycle|motorcycle|boat|taxi|truck|tram|subway|helicopter|scooter|ferry|van|ship|rickshaw|skateboard|hot air balloon'],
['Name an animal you might see at a zoo.','lion|elephant|tiger|giraffe|monkey|zebra|bear|penguin|gorilla|panda|hippopotamus|rhinoceros|crocodile|flamingo|kangaroo|leopard|cheetah|koala|otter|meerkat|lemur|sloth'],
['Name a pizza topping.','pepperoni|cheese|mushroom|pineapple|ham|sausage|olive|onion|chicken|tomato|bacon|bell pepper|anchovy|basil|jalapeno|spinach|corn|tuna'],
['Name a day of the week.','monday|friday|saturday|sunday|tuesday|wednesday|thursday'],
['Name a planet in our solar system.','earth|mars|jupiter|saturn|venus|mercury|neptune|uranus'],
['Name a hot drink.','coffee|tea|hot chocolate|hot water|latte|cappuccino|espresso|mocha|green tea|chai|matcha|herbal tea|americano'],
['Name a bird.','eagle|pigeon|parrot|sparrow|owl|penguin|crow|duck|chicken|robin|flamingo|seagull|peacock|swan|hawk|ostrich|woodpecker|dove|hummingbird|toucan|kingfisher|falcon'],
['Name a shape.','circle|square|triangle|rectangle|star|oval|diamond|hexagon|pentagon|heart|octagon|trapezium|rhombus|parallelogram|semicircle|heptagon'],
['Name a vegetable.','carrot|broccoli|potato|tomato|onion|pea|cucumber|lettuce|spinach|cabbage|corn|pepper|cauliflower|celery|eggplant|garlic|pumpkin|zucchini|asparagus|beetroot|radish|kale'],
['Name something you take to the beach.','towel|sunscreen|swimsuit|sunglasses|umbrella|water|hat|sandals|bucket|ball|book|chair|food|cooler|shovel|surfboard|snorkel'],
['Name a month of the year.','january|december|june|july|august|february|march|april|may|october|november|september'],
['Name an ice cream flavour.','vanilla|chocolate|strawberry|mint chocolate chip|cookies and cream|cookie dough|caramel|coffee|pistachio|mango|raspberry|coconut|lemon|matcha|banana|cherry|rocky road'],
['Name a country in Asia.','china|japan|india|thailand|south korea|vietnam|singapore|indonesia|malaysia|philippines|pakistan|nepal|bangladesh|sri lanka|cambodia|laos|myanmar|mongolia|taiwan|north korea|bhutan|brunei|maldives|kazakhstan|afghanistan|iran|iraq|saudi arabia|united arab emirates|qatar|israel|jordan|lebanon|oman|yemen|bahrain|kuwait']
].map(([q,a])=>({q,a:a.split('|')}));
const aliases={'soccer':'football','ping pong':'table tennis','aeroplane':'plane','airplane':'plane','bike':'bicycle','motorbike':'motorcycle','gray':'grey','uk':'united kingdom','britain':'united kingdom','great britain':'united kingdom','england':'united kingdom','holland':'netherlands','czech republic':'czechia','hippo':'hippopotamus','rhino':'rhinoceros','capsicum':'bell pepper','yoghurt':'yogurt','oats':'oatmeal','egg':'eggs','fries':'chips','drum':'drums','mushrooms':'mushroom','olives':'olive','korea':'south korea','uae':'united arab emirates','choc':'chocolate','mint':'mint chocolate chip','cookies & cream':'cookies and cream'};
bank.push(...[
['Name a movie.','titanic|avatar|the lion king|harry potter and the philosopher\'s stone|star wars|the avengers|frozen|shrek|jurassic park|the dark knight|toy story|barbie|oppenheimer|jaws|forrest gump|the matrix|inception|the godfather|finding nemo|home alone|back to the future|the terminator|aladdin|beauty and the beast|the little mermaid|inside out|coco|up|ratatouille|moana|zootopia|wicked|gladiator|interstellar|the shawshank redemption|pulp fiction|the wizard of oz|casablanca|spirited away|how to train your dragon|kung fu panda|despicable me|minions|cars|walle|elf|mean girls|legally blonde|ghostbusters|rocky|superman|batman|spider man|iron man|black panther'],
['Name a dog breed.','golden retriever|labrador retriever|german shepherd|poodle|bulldog|chihuahua|husky|beagle|pug|dachshund|dalmatian|rottweiler|border collie|shih tzu|pomeranian|corgi|doberman|great dane|boxer|cocker spaniel|yorkshire terrier|french bulldog|samoyed|akita|shiba inu|maltese|bichon frise|bernese mountain dog|saint bernard|newfoundland|basset hound|greyhound|whippet|borzoi|bull terrier|staffordshire bull terrier|schnauzer|irish wolfhound|afghan hound|chow chow|basenji|cavalier king charles spaniel|papillon|weimaraner|vizsla|saluki|bloodhound'],
['Name an awards show.','oscars|grammys|emmys|golden globes|baftas|the game awards|tony awards|mtv video music awards|brit awards|billboard music awards|american music awards|screen actors guild awards|bet awards|kids choice awards|peoples choice awards|country music association awards|academy of country music awards|independent spirit awards'],
['Name a superhero.','superman|spider man|batman|iron man|captain america|wonder woman|hulk|thor|black panther|flash|aquaman|deadpool|wolverine|doctor strange|black widow|captain marvel|green lantern|hawkeye|ant man|scarlet witch|vision|supergirl|robin|daredevil|nightwing|storm|cyclops|jean grey|shazam|green arrow|cyborg|batgirl|the thing|mister fantastic|invisible woman|human torch|wasp|blue beetle|moon knight'],
['Name a video game.','minecraft|fortnite|roblox|grand theft auto|super mario bros|call of duty|pokemon|fifa|tetris|the legend of zelda|among us|league of legends|valorant|overwatch|counter strike|rocket league|animal crossing|the sims|elden ring|stardew valley|terraria|geometry dash|clash of clans|clash royale|candy crush|angry birds|subway surfers|temple run|pac man|sonic the hedgehog|street fighter|mortal kombat|halo|doom|half life|portal|undertale|cuphead|hollow knight|celeste|dota 2|pubg|genshin impact|honkai star rail|brawl stars|fall guys|fallout|skyrim|the last of us|red dead redemption|god of war|dark souls|resident evil|silent hill|final fantasy|kingdom hearts|splatoon|mario kart|super smash bros'],
['Name a fast food chain.','mcdonalds|kfc|burger king|subway|pizza hut|dominos|taco bell|wendys|popeyes|chick fil a|five guys|dairy queen|dunkin|papa johns|shake shack|in n out|chipotle|panda express|jollibee|tim hortons|sonic|arbys|little caesars|carls jr|hardees|the pizza company|texas chicken|bonchon|mos burger|sizzler'],
['Name a school subject.','mathematics|english|science|history|geography|art|music|physical education|biology|chemistry|physics|computer science|economics|french|spanish|german|chinese|thai|drama|religious studies|business studies|design and technology|psychology|sociology|literature|media studies|food technology|philosophy|politics|latin'],
['Name a profession.','doctor|teacher|nurse|engineer|lawyer|police officer|firefighter|chef|accountant|pilot|dentist|scientist|programmer|artist|actor|musician|architect|farmer|driver|electrician|plumber|mechanic|journalist|photographer|veterinarian|pharmacist|soldier|builder|hairdresser|waiter|librarian|paramedic|surgeon|designer|astronaut|banker|receptionist|translator|psychologist|therapist|social worker'],
['Name an animal beginning with C.','cat|cow|chicken|crocodile|camel|cheetah|chimpanzee|crab|crow|cobra|chameleon|cougar|coyote|capybara|chinchilla|cockatoo|canary|caterpillar|centipede|cicada|clam|clownfish|cod|cormorant|crane|caribou|cassowary|cuttlefish|coati|caracal|condor|cockroach|cricket|cuckoo'],
['Name a dessert.','ice cream|cake|chocolate cake|brownie|cheesecake|cookies|apple pie|pudding|doughnut|tiramisu|cupcake|chocolate|waffles|pancakes|crepe|macaron|mousse|creme brulee|custard|trifle|tart|sorbet|gelato|banana split|baklava|pavlova|churros|eclair|profiterole|sticky toffee pudding|mango sticky rice|rice pudding|mochi|flan'],
['Name an item of clothing.','shirt|trousers|dress|shoes|socks|t shirt|jeans|jacket|hat|shorts|skirt|sweater|hoodie|coat|underwear|scarf|gloves|tie|blouse|suit|vest|cardigan|boots|sandals|pajamas|swimsuit|bikini|leggings|tights|belt|cap|raincoat|jumper|sweatshirt|blazer|uniform|waistcoat'],
['Name a part of the human body.','head|arm|leg|hand|foot|eye|nose|ear|mouth|heart|brain|finger|toe|knee|elbow|shoulder|back|neck|stomach|chest|hair|skin|lung|liver|kidney|tongue|tooth|ankle|wrist|hip|thumb|chin|forehead|cheek|eyebrow|eyelash|palm|heel|spine|rib|skull'],
['Name a type of weather.','rain|sunshine|snow|wind|storm|cloudy|fog|thunderstorm|hail|sleet|drizzle|blizzard|hurricane|tornado|mist|heatwave|frost|sunny|overcast|typhoon|sandstorm|rainbow|thunder|lightning|monsoon'],
['Name a piece of computer hardware.','keyboard|mouse|monitor|processor|graphics card|ram|motherboard|hard drive|speaker|printer|webcam|microphone|headphones|power supply|ssd|fan|case|touchpad|scanner|router|usb drive|network card|sound card|optical drive|heatsink|joystick|game controller|projector|trackball|drawing tablet']
].map(([q,a])=>({q,a:a.split('|')})));
Object.assign(aliases,{'harry potter':'harry potter and the philosophers stone','philosophers stone':'harry potter and the philosophers stone','sorcerers stone':'harry potter and the philosophers stone','academy awards':'oscars','oscar':'oscars','grammy awards':'grammys','grammy':'grammys','emmy awards':'emmys','emmy':'emmys','bafta':'baftas','golden globe':'golden globes','golden globe awards':'golden globes','tonys':'tony awards','brits':'brit awards','vm as':'mtv video music awards','vmas':'mtv video music awards','spiderman':'spider man','antman':'ant man','the flash':'flash','gta':'grand theft auto','super mario':'super mario bros','mario':'super mario bros','zelda':'the legend of zelda','cod':'call of duty','lol':'league of legends','csgo':'counter strike','cs2':'counter strike','pacman':'pac man','ea fc':'fifa','maccas':'mcdonalds','mcdonald':'mcdonalds','dominos pizza':'dominos','lab':'labrador retriever','labrador':'labrador retriever','golden':'golden retriever','siberian husky':'husky','pembroke welsh corgi':'corgi','german shepard':'german shepherd','sausage dog':'dachshund','dobermann':'doberman','maths':'mathematics','math':'mathematics','pe':'physical education','ict':'computer science','it':'computer science','dt':'design and technology','re':'religious studies','cop':'police officer','policeman':'police officer','policewoman':'police officer','fireman':'firefighter','vet':'veterinarian','software developer':'programmer','software engineer':'programmer','croc':'crocodile','chimp':'chimpanzee','cookie':'cookies','donut':'doughnut','creme brulee':'creme brulee','tshirt':'t shirt','tee shirt':'t shirt','pants':'trousers','sweat pants':'trousers','pyjamas':'pajamas','tummy':'stomach','belly':'stomach','rainy':'rain','snowy':'snow','windy':'wind','foggy':'fog','clouds':'cloudy','sun':'sunshine','cpu':'processor','gpu':'graphics card','random access memory':'ram','solid state drive':'ssd','hdd':'hard drive','screen':'monitor','earphones':'headphones','computer mouse':'mouse','psu':'power supply','usb stick':'usb drive','flash drive':'usb drive'});

const everydayPrompts = bank.map((_, index) => index);
const christmasPrompts = [
 ['Name one of Santa’s reindeer.', 'rudolph|dasher|dancer|prancer|comet|vixen|cupid|donner|blitzen'],
 ['Name something you hang on a Christmas tree.', 'bauble|lights|tinsel|candy cane|bell|ribbon|angel ornament|star ornament|gingerbread ornament|paper chain|pine cone|beaded garland|snowflake ornament'],
 ['Name a Christmas song or carol.', 'jingle bells|all i want for christmas is you|last christmas|silent night|we wish you a merry christmas|deck the halls|joy to the world|o holy night|feliz navidad|white christmas|the first noel|little drummer boy|santa claus is coming to town|let it snow'],
 ['Name a food served at a Christmas dinner.', 'turkey|ham|roast potatoes|stuffing|gravy|christmas pudding|brussels sprouts|cranberry sauce|mashed potatoes|mince pie|pigs in blankets|roast beef|roast goose|yule log'],
 ['Name a Christmas film.', 'home alone|elf|the grinch|the polar express|a christmas carol|the santa clause|the christmas chronicles|klaus|love actually|the holiday|its a wonderful life|miracle on 34th street|the nightmare before christmas|arthur christmas'],
 ['Name a colour you associate with Christmas.', 'red|green|white|gold|silver|blue|brown|black|purple|pink|yellow|orange'],
 ['Name something people put in a Christmas stocking.', 'chocolate|candy|small toy|socks|orange|gift card|candy cane|coins|puzzle|keychain|lip balm|stickers|notebook|hair clips'],
].map(([q, answers]) => {
 const index = bank.length;
 bank.push({q, a: answers.split('|')});
 return index;
});
const christmasAliases = {
 'rudolph the red nosed reindeer': 'rudolph',
 'donder': 'donner',
 'ornament': 'bauble',
 'ornaments': 'bauble',
 'christmas lights': 'lights',
 'candy canes': 'candy cane',
 'how the grinch stole christmas': 'the grinch',
 'sweets': 'candy',
 'toy': 'small toy',
};

const celebrationPacks = [
 ['01-01','New Year’s Day',[
  ['Name a common New Year’s resolution.','exercise more|lose weight|save money|eat healthier|quit smoking|learn a language|read more|sleep more'],
  ['Name something you see at a New Year countdown.','fireworks|clock|confetti|crowd|balloons|stage|lights|countdown screen'],
  ['Name a city known for New Year celebrations.','new york|london|sydney|paris|dubai|bangkok|tokyo|singapore|rio de janeiro'],
  ['Name a drink people use for a New Year toast.','champagne|sparkling wine|wine|juice|cider|beer|sparkling water|mocktail'],
  ['Name something people wear to a New Year party.','dress|suit|party hat|sparkly jacket|heels|bow tie|crown|mask'],
  ['Name something people write goals in.','notebook|journal|planner|diary|calendar|phone|spreadsheet|whiteboard'],
  ['Name something that makes noise at a celebration.','fireworks|party horn|music|drum|bell|whistle|clapping|cheering'],
 ]],
 ['lunar','Lunar New Year',[
  ['Name an animal in the Chinese zodiac.','dragon|tiger|rabbit|snake|rat|horse|monkey|dog|pig|rooster|ox|goat'],
  ['Name a colour associated with Lunar New Year.','red|gold|yellow|orange|pink|green'],
  ['Name a food served at a Lunar New Year gathering.','dumplings|fish|spring rolls|noodles|rice cake|mandarin orange|sticky rice|hot pot'],
  ['Name a decoration you might see at Lunar New Year.','lantern|red envelope|paper cutting|couplet|dragon|kumquat tree|plum blossoms|zodiac figurine'],
  ['Name an instrument you might hear during a lion dance.','drum|cymbals|gong'],
  ['Name a fruit given as a Lunar New Year gift.','orange|mandarin|tangerine|pomelo|pineapple|apple|kumquat'],
  ['Name something people wish each other for Lunar New Year.','good luck|prosperity|good health|happiness|wealth|success|peace|long life'],
 ]],
 ['02-14','Valentine’s Day',[
  ['Name a flower given on Valentine’s Day.','rose|tulip|lily|orchid|carnation|daisy|sunflower|peony'],
  ['Name a Valentine’s Day gift.','chocolate|flowers|card|teddy bear|jewellery|perfume|balloons|gift basket'],
  ['Name a colour associated with Valentine’s Day.','red|pink|white|purple|gold'],
  ['Name a place people might go on a date.','restaurant|cinema|park|cafe|beach|museum|zoo|bowling alley'],
  ['Name a dessert people might share on a date.','ice cream|cake|brownie|cheesecake|tiramisu|chocolate mousse|sundae|fondue'],
  ['Name something you might draw on a Valentine’s card.','heart|rose|cupid|kiss|arrow|teddy bear|flowers|balloon'],
  ['Name a romantic film.','titanic|the notebook|romeo and juliet|pretty woman|notting hill|la la land|pride and prejudice|love actually'],
 ]],
 ['04-13','Songkran',[
  ['Name something people use to splash water at Songkran.','water gun|bucket|hose|bowl|cup|bottle|scoop|sprayer'],
  ['Name a Thai city people visit for Songkran.','bangkok|chiang mai|pattaya|phuket|ayutthaya|khon kaen|hua hin|hat yai'],
  ['Name something you might protect in a waterproof pouch.','phone|money|keys|passport|wallet|camera|id card|earbuds'],
  ['Name a flower used in Thai festivities.','jasmine|marigold|lotus|orchid|rose|chrysanthemum'],
  ['Name a dish you might share at a Thai family gathering.','pad thai|tom yum|som tam|green curry|fried rice|massaman curry|mango sticky rice|grilled chicken'],
  ['Name something you might wear for a Songkran water fight.','floral shirt|shorts|sandals|goggles|hat|t shirt|swimsuit|raincoat'],
  ['Name a Thai holiday activity involving water.','water fight|pour water on elders hands|bathe a buddha statue|wash hands|splash friends|make scented water'],
 ]],
 ['04-22','Earth Day',[
  ['Name something you can recycle.','paper|plastic bottle|cardboard|aluminium can|glass bottle|newspaper|tin can|magazine'],
  ['Name a renewable energy source.','solar|wind|hydroelectric|geothermal|biomass|tidal|wave'],
  ['Name something you can plant in a garden.','tree|flower|tomato|carrot|basil|lettuce|mint|sunflower'],
  ['Name something you might pick up during a beach clean-up.','plastic bottle|plastic bag|straw|can|wrapper|fishing line|bottle cap|flip flop'],
  ['Name an animal people associate with conservation.','panda|tiger|elephant|sea turtle|rhino|polar bear|orangutan|whale'],
  ['Name something reusable you can take when you go out.','water bottle|shopping bag|coffee cup|lunch box|cutlery|straw|water flask|cloth napkin'],
  ['Name somewhere you might explore nature.','forest|park|mountain|beach|river|lake|wetland|nature reserve'],
 ]],
 ['06-08','World Oceans Day',[
  ['Name a sea animal.','fish|shark|whale|dolphin|octopus|sea turtle|jellyfish|crab|seahorse|lobster'],
  ['Name an ocean.','pacific|atlantic|indian|arctic|southern'],
  ['Name something you might see on a coral reef.','coral|clownfish|sea turtle|starfish|parrotfish|sea anemone|moray eel|sea sponge'],
  ['Name something a snorkeller wears.','mask|snorkel|fins|wetsuit|rash guard|life jacket|swim cap'],
  ['Name a sport played in or on the sea.','surfing|swimming|sailing|diving|windsurfing|kayaking|paddleboarding|kitesurfing'],
  ['Name something you might find washed up on a beach.','shell|seaweed|driftwood|bottle|pebble|sea glass|coconut|starfish'],
  ['Name a mammal that lives in the sea.','dolphin|whale|seal|orca|sea lion|walrus|dugong|manatee|sea otter'],
 ]],
 ['10-31','Halloween',[
  ['Name a Halloween costume.','witch|ghost|vampire|zombie|skeleton|pirate|mummy|werewolf|black cat'],
  ['Name something you might see in a haunted house.','ghost|spiderweb|skeleton|bat|coffin|candle|portrait|creaky door'],
  ['Name a Halloween decoration.','pumpkin|skeleton|spiderweb|ghost|bat|tombstone|witch hat|candles'],
  ['Name a trick-or-treat sweet.','chocolate|lollipop|gummies|candy corn|caramel|toffee|jelly beans|marshmallow'],
  ['Name an animal associated with Halloween.','black cat|bat|spider|owl|wolf|raven|rat|crow'],
  ['Name a colour associated with Halloween.','orange|black|purple|green|red|white|yellow'],
  ['Name something you can make with pumpkin.','pumpkin pie|pumpkin soup|jack o lantern|pumpkin bread|pumpkin curry|roasted pumpkin|pumpkin muffins|pumpkin puree'],
 ]],
 ['12-25','Christmas',null],
];
for (const pack of celebrationPacks) {
 const questions = pack[2];
 pack[2] = questions ? questions.map(([q, answers]) => {
  const index = bank.length;
  bank.push({q, a: answers.split('|')});
  return index;
 }) : christmasPrompts;
}
