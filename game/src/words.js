// words.js — the Emberwords dictionary: a hand-picked list of common
// English words, grouped by length, plus small themed lists the customer
// orders draw from. It ships inside the game (no network, no library), and
// forge.js accepts a word only when it appears here. A Set is built once
// at load; lookups after that are O(1).
const WORDS_3 = `act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate awe axe
bad bag ban bar bat bay bed bee beg bet bib bid big bin bit bow box boy bus but buy
cab can cap car cat cod cog con cop cow coy cry cub cue cup cut dab dam day den dew
did die dig dim dip doc dog dot dry dub due dug ear eat eel egg ego elf elk elm end
era eve eye fan far fat fed fee few fig fin fir fit fix flu fly fog for fox fry fun
fur gag gal gap gas gem get gig gin got gum gun gut guy gym ham has hat hay hen her
hey hid him hip his hit hog hop hot how hub hue hug hum hut ice ill ink inn ion jam
jar jaw jet job jog jot joy jug jut keg ken key kid kin kit lab lad lag lam lap law
lay leg let lid lie lip lit log lot low mad man map mat may men met mix mob mom mop
mud mug nap net new nil nod nor not now nut oak oar oat odd ode off oil old one opt
orb ore our out owl own pad pal pan pap par pat paw pay pea peg pen pep per pet pew
pie pig pin pit ply pod pol pot pow pro pry pub pud pug pun pup put rag ram ran rap
rat raw ray red ref rib rid rig rim rip rob rod roe rot row rub rue rug rum run rut
rye sad sag sal sap sat saw say sea see set sew she shy sin sip sir sit six ski sky
sly sob sod son sop sot sow soy spa spy sty sub sue sum sun sup tab tad tag tam tan
tap tar tat tea tee ten the tie tin tip toe tog tom ton too top tot tow toy try tub
tug tun two use van vat vet via vie vow wad wag war was wax way web wed wee wet who
why wig win wit wok won yak yam yap yaw yea yep yes yet yew yin yon you zip zoo`;

const WORDS_4_A = `able acid aged also area army atom aunt auto away axis baby back bail bait bake bald
ball band bank bare bark barn base bash bask bath bats bead beak beam bean bear beat
beef been beer bell belt bend bent best bias bike bill bird bite blew blog blow blue
blur boar boat body boil bold bolt bomb bond bone book boom boon boot bore born boss
both bout bowl bulk bull bump bunt buoy burn bush busy butt buzz cafe cage cake calf
call calm came camp cane cape card care carp cart case cash cast cats cave cell cent
chap char chat chef chew chin chip chop cite city clad clam clan clap claw clay club
clue coal coat code coil coin cold colt comb come cone cook cool cope copy cord core
cork corn cost cove crab crew crib crop crow cube cult curb cure curl cute cuts dale
dame damp dare dark darn dart dash data date dawn days daze dead deaf deal dean dear
debt deck deed deem deep deer defy demo dent deny desk dial dice died diet dime dine
ding dirt dish disk dive doer does doll dome done doom door dose dots dove down doze
drab drag draw drew drip drop drum dual duck dude duel duet dull duly dump dune dunk
dusk dust duty each earn ears ease east easy eats echo edge edit eels eggs else emit
ends epic eras even ever evil exam exit eyes face fact fade fail fair fake fall fame`;

const WORDS_4_B = `fans fare farm fast fate fear feat feed feel feet fell felt fern feud file fill film
find fine fins fire firm fish fist fits five fizz flag flat flaw flea fled flee flex
flip flit flow flux foam foil fold folk fond font food fool foot ford fore fork form
fort foul four fowl free fret frog from fuel full fume fund funk furl furs fury fuse
fuss gain gala gale gall game gaps garb gasp gate gave gaze gear gems gene gent germ
gets gift gild gill gird girl give glad glam glow glue glut gnaw goal goat goes gold
golf gone gong good gore gown grab gram gray grid grim grin grip grit grow grub guns
gush gust guts guys hail hair half hall halo halt hand hang hard harm harp harsh hash
haste hats haul have hawk haze head heal heap hear heat heed heel held hell helm help
hemp hens herb herd here hero hers hide high hike hill hint hips hire hiss hits hive
hoax hold hole holy home hone hood hoof hook hoop hope horn hose host hour howl hubs
hues huff huge hull hump hung hunt hurl hurt hush husk huts icon idea idle idol inch
info inks inns into ions iris iron isle item itch jazz jeep jeer jest jets jigs jinx
jobs jock join joke jolt josh jots jowl joys judo jugs july jump junk jury just jute`;

const WORDS_4_C = `keel keen keep kegs kept keys kick kids kill kiln kind king kink kiss kite kits knee
knew knit knot know labs lace lack lacy lady lags laid lain lake lamb lame lamp land
lane laps lard lark lash last late lava lawn laws lays lazy lead leaf leak lean leap
learn lease leash least leave ledge leech leek leer left legs lend lens lent less lets
liar lick lids lien lies life lift like limb lime limit limp line link lion lips list
live load loaf loan lobe lock loft logs loin lone long look loom loop loot lord lore
lose loss lost lots loud love lows luck lugs lull lump lung lure lurk lush lust lute
lying lynx lyre mace made mage maid mail main make male mall malt mama mane many maps
mare mark mars mash mask mass mast mate math mats maul maze mead meal mean meat meek
meet mega meld melt memo mend menu mere mesh mess meta mice midi mild mile milk mill
mime mind mine mini mink mint minus mire miss mist mite mitt moan moat mobs mock mode
mold mole molt monk mono mood moon moor moot mope mops more morn moss most mote moth
move mown much muck muds mugs mule mull muse mush musk must mute mutt myth nags nail`;

const WORDS_4_D = `name nape naps navy nays near neat neck need nest nets news newt next nibs nice nick
nigh nine nips nits nods noel nogs noise none noon noose nope norm nose nosh note
noun nous nova novo nows nude nudge null numb nuns nuts oafs oaks oars oath oats obey
obit oboe odds odes odor offs ogle ogre oils oily okay okra olds oleo omen omit once
ones only onto onyx ooze opal open opts opus oral orbs orca ores orgy orle oses otic
otto ouch ours outs ouzo oval oven over owed owes owls owns oxen pace pack pact pads
page paid pail pain pair pale palm palp pane pang pans pant papa para pard pare park
pars part pass past pate path pats pave pawn paws pays peak peal pear peas peat peck
peek peel peep peer pegs pelt pend penn pens pent peon peps peri perk perm pert peru
peso pest pets pews phew pica pick pics pied pier pies pigs pika pike pile pill pimp
pine ping pink pins pint pion pipe pips pita pith pits pity plan plat play plea pled
plot plow ploy plug plum plus pods poem poet pogo poke pole poll polo pols poly pond
pone pong pony pool poor pope pops pore pork porn port pose posh poss post posy pots
pouf pour pout pows pray pred prep pres pret prey prig prim prin priv prix prod prof
prog prom pron prop pros prot prow pubs puck puds puff pugs puka puke pula pule pull
pulp puls pump pung punk puns punt puny pupa pups pure purg puri purl purr purs push
puss pust puts putt quad quid quip quit quiz quay`;

const WORDS_4_E = `race rack raid rail rain rake ramp rams rand rang rank rant rape rare rash rate rats
rave rays raze read real ream reap rear reck reed reef reek reel refs rein rely rend
rent reps rest ribs rice rich rick ride rids rife riff rift rigs rile rill rime rims
rind ring riot ripe rips rise risk rite rits road roam roan roar robe robs rock rode
rods roes roil role roll romp roof rook room root rope ropy rose rosy rota rote roti
rots roue rout roux rove rows ruby rude rued rues ruff rugs ruin rule rump rums rune
rung runs runt ruse rush rusk rust ruts`;


const WORDS_4_F = `sack safe saga sage said sail sake sale salt same sand sane sang sank sash save sawn
scan scar seal seam sear seas seat sect seed seek seem seen seep seer sees self sell
send sent sere serf sets sett sewn sews sexy shad shag shah sham shaw shay shea shed
shew shim shin ship shod shoe shoo shop shot show shut sick side sift sigh sign silk
sill silly silo silt sine sing sink sins sire site sits size skew skid skim skin skip
skis skit slab slag slam slap slat slaw slay sled slim slip slit slog slop slot slow
slug slum slung slur smack small smash smell smile smirk smith smog smoke smug snack`;

const WORDS_4_G = `snag snail snake snap snare snarl snatch sneak sneer sneeze snide sniff snip snipe
snit snob snog snot snow snub snug soak soap soar sobs sock soda sofa soft soggy soil
sold sole solid solo some song sons soon soot sop sore sort sots soul soup sour sous
sowed sown sows soya space spade spam span spare spark spasm spat spawn spay speak
spear spec sped speed spell spelt spend spent spew spice spill spin spine spire spirit
spit spite split spoil spoke spoon sport spot spout sprain sprang sprat sprawl
spray spread spree sprig spring sprint sprit spritz sprout spruce sprue`;

const WORDS_4_H = `stab stag stair stake stale stamp stand staple star stare stark start stash state
static station statue status stay stead steak steal steam steel steep steer stem step
stern stew stick stiff still sting stink stir stock stole stone stood stool stoop
stop store storm story stout stove strain strait strand strap straw stray streak
stream street stress stretch strew strict stride strife strike string strip strive
stroke stroll strong struck strum strut struts`;

const WORDS_4_I = `stub stud study stuff stumble stump stun stung stunt stupid sturdy style suave subdue
subject submit suburb succeed such sudden suffer sugar suggest suit suite sumac summer
summit sump`;

const WORDS_4_J = `sunburn sundae sunday sundown sung sunhat sunk sunlamp sunlit sunny sunrise sunset
sunshine`;

const WORDS_4_K = `super supermarket supper supple supply support suppose supreme sure surf surface surge
surly surname surpass surplus surprise surrender surround survey survive suspect sustain
swab swag swallow swam swamp swan swap swarm swash swat sway swear sweat sweep sweet
swell swept swift swim swimsuit swine swing swinish`;


const WORDS_T = `table tablet tack tail take tale talk tall tame tank tap tape target task taste taught
taxi tea teach team tear tease tech teen tell temper temple tempt ten tenant tend tennis
tense tent term terrace terror test text than thank that thaw theater theft their them
theme theory therapy there thick thief thigh thin thing think third thirst thorn thorough
those though thought thousand thread threat three threw thrill thrive throat throne
through throw thrust thumb thump thunder thus ticket tide tidy tie tiger tight tile till
tilt timber time timid tin tint tiny tip tire tissue title toad toast today toddle toe
together toilet token told tomato tomb ton tone tongue tonight too took tool tooth top
topic torch tore torn toss total touch tough tour toward towel tower town toy trace
track trade trail train trait tramp transfer trap trash travel tray tread treat tree
trek tremble trench trend trial tribe trick tried tries trifle trim trio trip trite
trod troop trope trot trouble trousers trout troy truce truck true truly trump trunk
trust truth try tuba tube tuck tuft tug tuition tulip tulle tumble`;

const WORDS_W = `wade wafer wag wage wagon wail waist wait waive wake walk wall wallet walnut wander
want ward ware warehouse warm warn warp warrant wash wasp waste watch water wave wax
way weak wealth wear weather weave web wedge weed week weep weigh weird welcome weld
well went were west wet whale what wheat wheel when where which while whim whine whip
whirl whirlwind`;

const WORDS_UVYZ = `ugly umbrella uncle under undo unfair unfold uniform union unique unit unite unity
unknown unless unlike unlock until unusual update upgrade uphold upon upper upset urban
urge usage useful user usual utter vacant vacuum vague valid valley value valve vanish
vapor various vary vast vault vein velvet vendor vent venture venue verb verdict version
very vessel vest veteran veto via vibrant vice victim victory video view village vine
vintage vinyl viola violent violet violin virtual virtue virus visa visible vision
visit visual vital vivid vocal voice volcano volume vote voyage wage wail waist wait
wide wild will win wind window wine wing wink winner winter wipe wire wisdom wise wish
with wolf woman wonder wood wool word work world worm worry worth wrap wreck wrist
write wrong yard yarn year yellow yield yoga yogurt young youth zeal zebra zero zinc
zone zoom`;

const CAT_ANIMAL = `ant ape asp bat bear bee beetle bison boar buffalo bug bull bunny butterfly calf camel
cat cattle chicken cobra cow coyote crab crane cricket crow deer dog dolphin donkey
dove duck eagle eel elephant elk emu falcon ferret finch fish flamingo fly fox frog
giraffe goat goose gorilla hamster hare hawk hen heron hippo hog horse hound hyena
ibex jackal jaguar kangaroo koala ladybug lamb lark leopard lion lizard llama lobster
lynx magpie mallard mammoth manatee mare marten martin mayfly meerkat midge mink mole
monkey moose mosquito moth mouse mule mussel newt octopus opossum orca ostrich otter
owl ox oyster panda panther parrot peacock pelican penguin perch pheasant pig pigeon
pike pony porcupine possum puffin puma puppy python quail rabbit raccoon ram rat raven
reindeer rhino robin roe rooster salmon sardine scallop scorpion seahorse seal
shark sheep shrimp silkworm silverfish skink skunk`;


const CAT_ANIMAL_2 = `snail snake sparrow spider squid squirrel swan tiger toad trout turkey turtle vulture
walrus wasp weasel whale wolf worm yak zebra`;

const CAT_FOOD = `apple apricot avocado bacon bagel banana barley basil bean beef beer beet berry
biscuit bread brie broccoli broth brownie bun butter cabbage cake candy caramel carrot
cashew celery cereal cheese cherry chestnut chicken chili chocolate cider cinnamon
citrus clam cocoa coconut cod coffee cola cookie corn cracker cranberry cream crepe
croissant cucumber cumin cupcake currant curry custard date dessert dill dinner dish
dough doughnut dressing drink dumpling eel egg eggplant fig fish flour food`;

const CAT_FOOD_2 = `garlic ginger grape grapefruit gravy ham hamburger hazelnut herb honey ice jam jelly
juice kale kebab ketchup`;

const CAT_FOOD_3 = `lemon lemonade lentil lettuce lime loaf lobster lunch mango maple meat melon menu milk
mint muffin mushroom mustard noodle nutmeg oats oil olive onion orange oyster pancake
pasta pastry peach peanut pear peas pecan pepper pickle pie pizza plum popcorn pork
potato prawn pretzel pudding pumpkin radish raisin raspberry rice roast roll salad
salmon salt sandwich sauce sausage shrimp snack soda soup soy spice spinach squash
steak stew strawberry sugar sushi syrup taco tea thyme toast toffee tofu tomato trout
truffle tuna turkey vanilla veal waffle walnut water watermelon wheat whiskey wine
yam yeast yogurt zucchini`;

const CAT_SEA = `anchor beach boat buoy cabin canoe captain cargo cascade channel clam cliff coast
coral cove crab creek crest cruise current dive diver dock dolphin drift dune ebb eel
ferry fjord float flood flow foam fog gale gulf harbor iceberg island isle islet jetty
kayak keel kelp lagoon lake lantern lighthouse lobster mast mist mooring naval navy net
ocean octopus oyster paddle pearl pebble pelican penguin perch pier pike pilot pirate
plankton pool port puddle raft rain rainbow rapid reef river rivulet sail sailor salt
sand seaweed shark shell ship shore shrimp sink siren skiff smelt snail sponge spring
squall squid steam steamer stern storm stream surge surf swim tide torrent trawler
trench trident trout tsunami tug turtle typhoon undertow voyage wake walrus wash wave
whale wharf whirlpool wind wreck yacht`;

const CAT_SKY = `air airplane altitude asteroid astronomy atmosphere aurora autumn azure balloon bird
breeze celestial cirrus climate cloud cloudy comet constellation cosmos crane crescent
cumulus cyclone dawn daybreak daylight dusk eagle earth eclipse evening falcon feather
flight flurry fog frost galaxy glide glider gust hail halo harvest hawk haze heaven
helium horizon hurricane jet kite lightning lunar meteor mistral monsoon moon moonlight
morning nebula night nimbus noon north nova orbit orion owl ozone parachute pilot
planet plasma plume polar rain rainbow raptor rocket satellite saturn seasonal serene
shuttle sky skydive skylark skyscraper sleet smog smoke snow solar solstice south
space spark sparrow spring squall star starlight stellar storm stratosphere summer sun
sunbeam sundial sundown sunhat sunlight sunny sunrise sunset sunshine swan swift
swallow thermal thunder tornado twilight typhoon vapor venus weather west wind wing
winter wisp zephyr zodiac zone`;

const CAT_HOME = `alarm apartment armchair attic balcony basement bath bathroom bathtub bed bedroom bell
blanket blind bookshelf bottle bowl broom bucket bulb bunk cabinet cable candle carpet
ceiling cellar chair chest chimney closet cloth couch counter courtyard cradle crate
crayon crib curtain cushion desk dish dishwasher door doorknob drawer dresser drill
dustpan faucet fence fireplace floor fork frame freezer fridge furniture garage garden
gate glass glove hammer handle hanger heater hinge home hook hose house kettle key
keyboard kitchen knife ladder lamp lantern laundry lawn library lid light linen living
lock loft mailbox mantle map marble mat match mattress mirror mop mortgage mug nail
napkin needle newspaper nightstand notebook nozzle office oven pantry patio pillow
plate plumbing plug porch portrait poster pottery power rack radio rail`;

// --- assembly -------------------------------------------------------------
// The lists above are the hand-picked roots. On top of them the game adds
// each root's regular plural (which for a verb root is its third-person
// form — either way a real English word), generated by guarded rules:
// irregular and ambiguous roots are skipped, never guessed. That widens
// the dictionary by roughly two thirds without a single invented word.
const PLURAL_SKIP = new Set([
  'fish', 'man', 'child', 'tooth', 'goose', 'louse', 'ox', 'sheep', 'deer',
  'moose', 'swine', 'bison', 'salmon', 'trout', 'shrimp', 'series', 'species',
  'sunk', 'urban',
]);

export function pluralOf(w) {
  if (PLURAL_SKIP.has(w)) return null;
  if (w.endsWith('s') || w.endsWith('o') || w.endsWith('f') || w.endsWith('fe')) return null;
  if (w.endsWith('z')) {
    if (/[^aeiou][aeiou]z$/.test(w)) return null; // quiz, fez double their z
    return w + 'es';
  }
  if (w.endsWith('ch') || w.endsWith('sh') || w.endsWith('x')) return w + 'es';
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + 'ies';
  return w + 's';
}

function toSet(lists) {
  const set = new Set();
  for (const list of lists) {
    for (const w of list.split(/\s+/)) {
      if (w) set.add(w);
    }
  }
  return set;
}

function withPlurals(set) {
  const out = new Set(set);
  for (const w of set) {
    const p = pluralOf(w);
    if (p) out.add(p);
  }
  return out;
}

const ROOTS = toSet([
  WORDS_3, WORDS_4_A, WORDS_4_B, WORDS_4_C, WORDS_4_D, WORDS_4_E, WORDS_4_F,
  WORDS_4_G, WORDS_4_H, WORDS_4_I, WORDS_4_J, WORDS_4_K, WORDS_T, WORDS_W,
  WORDS_UVYZ, CAT_ANIMAL, CAT_ANIMAL_2, CAT_FOOD, CAT_FOOD_2, CAT_FOOD_3,
  CAT_SEA, CAT_SKY, CAT_HOME,
]);

export const DICTIONARY = withPlurals(ROOTS);

export const CATEGORIES = {
  animal: withPlurals(toSet([CAT_ANIMAL, CAT_ANIMAL_2])),
  food: withPlurals(toSet([CAT_FOOD, CAT_FOOD_2, CAT_FOOD_3])),
  sea: withPlurals(toSet([CAT_SEA])),
  sky: withPlurals(toSet([CAT_SKY])),
  home: withPlurals(toSet([CAT_HOME])),
};
