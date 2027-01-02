package com.routinio.ui

import com.routinio.R
import com.routinio.ui.IconCategory.CHORES
import com.routinio.ui.IconCategory.CLOTHING
import com.routinio.ui.IconCategory.EXERCISE_WELLNESS
import com.routinio.ui.IconCategory.FINANCE_ADMIN
import com.routinio.ui.IconCategory.FOOD_DRINK
import com.routinio.ui.IconCategory.GENERAL
import com.routinio.ui.IconCategory.HEALTH
import com.routinio.ui.IconCategory.HYGIENE
import com.routinio.ui.IconCategory.MORNING_SLEEP
import com.routinio.ui.IconCategory.OUTDOORS_PETS
import com.routinio.ui.IconCategory.RELAX_WELLBEING
import com.routinio.ui.IconCategory.SOCIAL_OTHER
import com.routinio.ui.IconCategory.WORK_STUDY

/**
 * Every icon that can be picked, grouped by category in the order they're shown. The pictures are
 * from Twemoji (CC BY 4.0). Names are saved with each task, so they can't change.
 */
val taskIcons: List<TaskIcon> = listOf(
    // General
    TaskIcon(
        "star", "Star", GENERAL,
        listOf("goal", "reward", "wish", "favourite", "default"), R.drawable.task_icon_star,
    ),
    TaskIcon(
        "glowing-star", "Glowing star", GENERAL,
        listOf("shine", "reward", "goal", "special"), R.drawable.task_icon_glowing_star,
    ),
    TaskIcon("fire", "Fire", GENERAL, listOf("flame", "heat", "hot", "motivation"), R.drawable.task_icon_fire),
    TaskIcon(
        "lightning", "Lightning", GENERAL,
        listOf("electricity", "power", "fast", "energy"), R.drawable.task_icon_lightning,
    ),
    TaskIcon(
        "light-bulb", "Light bulb", GENERAL,
        listOf("idea", "light", "bulb", "electric"), R.drawable.task_icon_light_bulb,
    ),
    TaskIcon(
        "ribbon", "Ribbon", GENERAL,
        listOf("cause", "charity", "support", "reminder"), R.drawable.task_icon_ribbon,
    ),
    TaskIcon(
        "thumbs-up", "Thumbs up", GENERAL,
        listOf("approve", "like", "good", "positive"), R.drawable.task_icon_thumbs_up,
    ),

    // Morning & sleep
    TaskIcon(
        "alarm-clock", "Alarm clock", MORNING_SLEEP,
        listOf("wake", "time", "morning"), R.drawable.task_icon_alarm_clock,
    ),
    TaskIcon("watch", "Watch", MORNING_SLEEP, listOf("time", "clock", "schedule", "wrist"), R.drawable.task_icon_watch),
    TaskIcon("sun", "Sun", MORNING_SLEEP, listOf("morning", "sun", "wake up"), R.drawable.task_icon_sun),
    TaskIcon(
        "sun-with-face", "Sun with face", MORNING_SLEEP,
        listOf("morning", "sunshine", "wake up", "bright"), R.drawable.task_icon_sun_with_face,
    ),
    TaskIcon("moon", "Moon", MORNING_SLEEP, listOf("night", "bedtime", "sleep", "evening"), R.drawable.task_icon_moon),
    TaskIcon(
        "new-moon", "New moon", MORNING_SLEEP,
        listOf("night", "dark", "evening", "bedtime"), R.drawable.task_icon_new_moon,
    ),
    TaskIcon("bed", "Bed", MORNING_SLEEP, listOf("sleep", "nap", "make bed"), R.drawable.task_icon_bed),
    TaskIcon("zzz", "Zzz", MORNING_SLEEP, listOf("sleep", "nap", "rest", "drowsy"), R.drawable.task_icon_zzz),

    // Hygiene
    TaskIcon("toothbrush", "Toothbrush", HYGIENE, listOf("teeth", "brush", "dental"), R.drawable.task_icon_toothbrush),
    TaskIcon("tooth", "Tooth", HYGIENE, listOf("floss", "dental", "teeth"), R.drawable.task_icon_tooth),
    TaskIcon("shower", "Shower", HYGIENE, listOf("wash", "bath"), R.drawable.task_icon_shower),
    TaskIcon("bathtub", "Bathtub", HYGIENE, listOf("bath", "wash", "soak"), R.drawable.task_icon_bathtub),
    TaskIcon("soap", "Soap", HYGIENE, listOf("wash", "clean", "hands"), R.drawable.task_icon_soap),
    TaskIcon(
        "lotion", "Lotion", HYGIENE,
        listOf("lotion", "moisturize", "face", "sunscreen", "cream"), R.drawable.task_icon_lotion,
    ),
    TaskIcon("razor", "Razor", HYGIENE, listOf("shave", "shaving", "groom"), R.drawable.task_icon_razor),
    TaskIcon(
        "lipstick", "Lipstick", HYGIENE,
        listOf("makeup", "beauty", "cosmetics", "lips"), R.drawable.task_icon_lipstick,
    ),
    TaskIcon(
        "mirror", "Mirror", HYGIENE,
        listOf("reflection", "groom", "vanity", "check"), R.drawable.task_icon_mirror,
    ),
    TaskIcon("haircut", "Haircut", HYGIENE, listOf("hair", "groom", "barber", "trim"), R.drawable.task_icon_haircut),
    TaskIcon(
        "nail-polish", "Nail polish", HYGIENE,
        listOf("nails", "grooming", "beauty"), R.drawable.task_icon_nail_polish,
    ),

    // Food & drink
    TaskIcon("coffee", "Coffee", FOOD_DRINK, listOf("drink", "tea", "morning"), R.drawable.task_icon_coffee),
    TaskIcon("tea", "Tea", FOOD_DRINK, listOf("drink", "hot", "herbal", "green tea"), R.drawable.task_icon_tea),
    TaskIcon("teapot", "Teapot", FOOD_DRINK, listOf("tea", "brew", "hot drink"), R.drawable.task_icon_teapot),
    TaskIcon("water", "Water", FOOD_DRINK, listOf("drink", "hydrate"), R.drawable.task_icon_water),
    TaskIcon("milk", "Milk", FOOD_DRINK, listOf("drink", "dairy", "glass"), R.drawable.task_icon_milk),
    TaskIcon(
        "beer-mug", "Beer mug", FOOD_DRINK,
        listOf("beer", "drink", "evening", "relax"), R.drawable.task_icon_beer_mug,
    ),
    TaskIcon(
        "wine-glass", "Wine glass", FOOD_DRINK,
        listOf("wine", "drink", "evening", "relax"), R.drawable.task_icon_wine_glass,
    ),
    TaskIcon(
        "pouring-liquid", "Pouring liquid", FOOD_DRINK,
        listOf("pour", "fill", "drink", "water"), R.drawable.task_icon_pouring_liquid,
    ),
    TaskIcon(
        "bowl", "Bowl", FOOD_DRINK,
        listOf("cereal", "oatmeal", "porridge", "breakfast", "soup"), R.drawable.task_icon_bowl,
    ),
    TaskIcon("egg", "Egg", FOOD_DRINK, listOf("breakfast", "cook", "protein"), R.drawable.task_icon_egg),
    TaskIcon(
        "cooking-pot", "Cooking pot", FOOD_DRINK,
        listOf("cook", "dinner", "stew", "soup", "meal prep"), R.drawable.task_icon_cooking_pot,
    ),
    TaskIcon(
        "fork-and-knife", "Fork and knife", FOOD_DRINK,
        listOf("dinner", "lunch", "meal", "eat", "cutlery"), R.drawable.task_icon_fork_and_knife,
    ),
    TaskIcon("bread", "Bread", FOOD_DRINK, listOf("loaf", "bake", "carbs", "toast"), R.drawable.task_icon_bread),
    TaskIcon("sandwich", "Sandwich", FOOD_DRINK, listOf("lunch", "snack", "food"), R.drawable.task_icon_sandwich),
    TaskIcon(
        "salad", "Salad", FOOD_DRINK,
        listOf("healthy", "greens", "vegetables", "lunch"), R.drawable.task_icon_salad,
    ),
    TaskIcon(
        "broccoli", "Broccoli", FOOD_DRINK,
        listOf("vegetable", "healthy", "greens", "eat"), R.drawable.task_icon_broccoli,
    ),
    TaskIcon(
        "avocado", "Avocado", FOOD_DRINK,
        listOf("healthy", "snack", "fat", "fruit"), R.drawable.task_icon_avocado,
    ),
    TaskIcon("apple", "Apple", FOOD_DRINK, listOf("fruit", "snack", "eat"), R.drawable.task_icon_apple),
    TaskIcon("banana", "Banana", FOOD_DRINK, listOf("fruit", "snack", "eat"), R.drawable.task_icon_banana),
    TaskIcon(
        "orange", "Orange", FOOD_DRINK,
        listOf("fruit", "snack", "citrus", "vitamin c"), R.drawable.task_icon_orange,
    ),
    TaskIcon("cupcake", "Cupcake", FOOD_DRINK, listOf("cake", "bake", "sweet", "treat"), R.drawable.task_icon_cupcake),
    TaskIcon(
        "baby-bottle", "Baby bottle", FOOD_DRINK,
        listOf("feed", "baby", "milk", "infant"), R.drawable.task_icon_baby_bottle,
    ),

    // Exercise & wellness
    TaskIcon(
        "meditation", "Meditation", EXERCISE_WELLNESS,
        listOf("mindfulness", "relax", "breathe", "yoga", "lotus"), R.drawable.task_icon_meditation,
    ),
    TaskIcon(
        "weights", "Weights", EXERCISE_WELLNESS,
        listOf("exercise", "gym", "workout", "strength", "lift"), R.drawable.task_icon_weights,
    ),
    TaskIcon(
        "standing", "Standing", EXERCISE_WELLNESS,
        listOf("posture", "balance", "still", "upright"), R.drawable.task_icon_standing,
    ),
    TaskIcon(
        "walking", "Walking", EXERCISE_WELLNESS,
        listOf("walking", "outside", "stroll"), R.drawable.task_icon_walking,
    ),
    TaskIcon(
        "running", "Running", EXERCISE_WELLNESS,
        listOf("exercise", "jog", "cardio", "run"), R.drawable.task_icon_running,
    ),
    TaskIcon(
        "cartwheeling", "Cartwheeling", EXERCISE_WELLNESS,
        listOf("exercise", "flexibility", "tumble", "gymnastics"), R.drawable.task_icon_cartwheeling,
    ),
    TaskIcon(
        "kneeling", "Kneeling", EXERCISE_WELLNESS,
        listOf("stretch", "posture", "pray", "floor"), R.drawable.task_icon_kneeling,
    ),
    TaskIcon(
        "biking", "Biking", EXERCISE_WELLNESS,
        listOf("cycle", "cycling", "bicycle", "cardio"), R.drawable.task_icon_biking,
    ),
    TaskIcon(
        "swimming", "Swimming", EXERCISE_WELLNESS,
        listOf("pool", "swim", "cardio", "water"), R.drawable.task_icon_swimming,
    ),
    TaskIcon(
        "surfing", "Surfing", EXERCISE_WELLNESS,
        listOf("surf", "wave", "beach", "sport", "board"), R.drawable.task_icon_surfing,
    ),
    TaskIcon(
        "climbing", "Climbing", EXERCISE_WELLNESS,
        listOf("rock climbing", "sport", "wall", "bouldering"), R.drawable.task_icon_climbing,
    ),
    TaskIcon(
        "basketball", "Basketball", EXERCISE_WELLNESS,
        listOf("sport", "ball", "shoot", "hoop"), R.drawable.task_icon_basketball,
    ),
    TaskIcon(
        "handball", "Handball", EXERCISE_WELLNESS,
        listOf("sport", "ball", "throw", "court"), R.drawable.task_icon_handball,
    ),
    TaskIcon(
        "fencing", "Fencing", EXERCISE_WELLNESS,
        listOf("sword", "sport", "duel", "blade"), R.drawable.task_icon_fencing,
    ),
    TaskIcon(
        "golfing", "Golfing", EXERCISE_WELLNESS,
        listOf("golf", "sport", "swing", "club"), R.drawable.task_icon_golfing,
    ),
    TaskIcon(
        "water-polo", "Water polo", EXERCISE_WELLNESS,
        listOf("sport", "swim", "pool", "ball"), R.drawable.task_icon_water_polo,
    ),
    TaskIcon(
        "biceps", "Biceps", EXERCISE_WELLNESS,
        listOf("muscle", "workout", "strength", "flex"), R.drawable.task_icon_biceps,
    ),
    TaskIcon(
        "lotus", "Lotus", EXERCISE_WELLNESS,
        listOf("yoga", "zen", "mindfulness", "flower", "calm"), R.drawable.task_icon_lotus,
    ),
    TaskIcon(
        "running-shoe", "Running shoe", EXERCISE_WELLNESS,
        listOf("run", "jog", "sneaker", "shoe", "sport"), R.drawable.task_icon_running_shoe,
    ),
    TaskIcon(
        "soccer", "Soccer", EXERCISE_WELLNESS,
        listOf("football", "sport", "kick", "ball", "outdoor"), R.drawable.task_icon_soccer,
    ),
    TaskIcon("tennis", "Tennis", EXERCISE_WELLNESS, listOf("sport", "racket", "ball"), R.drawable.task_icon_tennis),
    TaskIcon(
        "american-football", "American football", EXERCISE_WELLNESS,
        listOf("sport", "NFL", "gridiron", "ball"), R.drawable.task_icon_american_football,
    ),
    TaskIcon(
        "boxing", "Boxing", EXERCISE_WELLNESS,
        listOf("glove", "punch", "martial arts", "workout"), R.drawable.task_icon_boxing,
    ),
    TaskIcon(
        "martial-arts", "Martial arts", EXERCISE_WELLNESS,
        listOf("karate", "judo", "gi", "uniform", "training"), R.drawable.task_icon_martial_arts,
    ),
    TaskIcon(
        "badminton", "Badminton", EXERCISE_WELLNESS,
        listOf("sport", "racket", "shuttlecock"), R.drawable.task_icon_badminton,
    ),
    TaskIcon("skiing", "Skiing", EXERCISE_WELLNESS, listOf("ski", "snow", "winter sport"), R.drawable.task_icon_skiing),
    TaskIcon(
        "golf-flag", "Golf flag", EXERCISE_WELLNESS,
        listOf("golf", "hole", "flag", "putt"), R.drawable.task_icon_golf_flag,
    ),
    TaskIcon(
        "sports-medal", "Sports medal", EXERCISE_WELLNESS,
        listOf("win", "achievement", "award", "compete"), R.drawable.task_icon_sports_medal,
    ),
    TaskIcon(
        "stopwatch", "Stopwatch", EXERCISE_WELLNESS,
        listOf("time", "race", "timer", "running"), R.drawable.task_icon_stopwatch,
    ),
    TaskIcon(
        "gloves", "Gloves", EXERCISE_WELLNESS,
        listOf("hands", "winter", "sport", "grip"), R.drawable.task_icon_gloves,
    ),

    // Chores
    TaskIcon("broom", "Broom", CHORES, listOf("clean", "sweep", "tidy"), R.drawable.task_icon_broom),
    TaskIcon("sponge", "Sponge", CHORES, listOf("wipe", "scrub", "clean", "surfaces"), R.drawable.task_icon_sponge),
    TaskIcon("laundry", "Laundry", CHORES, listOf("washing", "clothes", "basket"), R.drawable.task_icon_laundry),
    TaskIcon("cooking", "Cooking", CHORES, listOf("fry", "pan", "meal", "kitchen"), R.drawable.task_icon_cooking),
    TaskIcon("trash", "Trash", CHORES, listOf("bin", "rubbish", "garbage", "take out"), R.drawable.task_icon_trash),
    TaskIcon(
        "recycling", "Recycling", CHORES,
        listOf("recycle", "bin", "green", "eco"), R.drawable.task_icon_recycling,
    ),
    TaskIcon(
        "plunger", "Plunger", CHORES,
        listOf("toilet", "drain", "unclog", "bathroom"), R.drawable.task_icon_plunger,
    ),
    TaskIcon("toilet", "Toilet", CHORES, listOf("bathroom", "clean", "scrub"), R.drawable.task_icon_toilet),
    TaskIcon(
        "roll-of-paper", "Roll of paper", CHORES,
        listOf("toilet paper", "tissues", "restock"), R.drawable.task_icon_roll_of_paper,
    ),
    TaskIcon("bucket", "Bucket", CHORES, listOf("mop", "floor", "cleaning", "wash"), R.drawable.task_icon_bucket),
    TaskIcon("plate", "Plate", CHORES, listOf("wash", "dishes", "meal", "kitchen"), R.drawable.task_icon_plate),
    TaskIcon("window", "Window", CHORES, listOf("clean", "wipe", "glass", "streak"), R.drawable.task_icon_window),
    TaskIcon("shopping", "Shopping", CHORES, listOf("groceries", "errands", "cart"), R.drawable.task_icon_shopping),
    TaskIcon(
        "shopping-bags", "Shopping bags", CHORES,
        listOf("shop", "buy", "errands", "bags"), R.drawable.task_icon_shopping_bags,
    ),
    TaskIcon(
        "package", "Package", CHORES,
        listOf("box", "organise", "organize", "pack", "declutter"), R.drawable.task_icon_package,
    ),
    TaskIcon("house", "House", CHORES, listOf("home", "tidy", "clean", "indoor"), R.drawable.task_icon_house),
    TaskIcon("key", "Key", CHORES, listOf("lock", "lock up", "secure"), R.drawable.task_icon_key),
    TaskIcon("car", "Car", CHORES, listOf("drive", "errands", "vehicle", "commute"), R.drawable.task_icon_car),
    TaskIcon(
        "fuel-pump", "Fuel pump", CHORES,
        listOf("petrol", "gas", "fill up", "car"), R.drawable.task_icon_fuel_pump,
    ),
    TaskIcon("hammer", "Hammer", CHORES, listOf("fix", "repair", "diy", "build", "tool"), R.drawable.task_icon_hammer),
    TaskIcon("wrench", "Wrench", CHORES, listOf("fix", "repair", "maintenance", "tool"), R.drawable.task_icon_wrench),
    TaskIcon("toolbox", "Toolbox", CHORES, listOf("tools", "fix", "repair", "diy"), R.drawable.task_icon_toolbox),
    TaskIcon("ladder", "Ladder", CHORES, listOf("climb", "fix", "maintenance", "diy"), R.drawable.task_icon_ladder),
    TaskIcon("scissors", "Scissors", CHORES, listOf("cut", "craft", "trim", "sew"), R.drawable.task_icon_scissors),
    TaskIcon(
        "thread", "Thread", CHORES,
        listOf("sew", "craft", "needle", "stitch", "mend"), R.drawable.task_icon_thread,
    ),
    TaskIcon(
        "sewing-needle", "Sewing needle", CHORES,
        listOf("sew", "craft", "stitch", "mend", "thread"), R.drawable.task_icon_sewing_needle,
    ),
    TaskIcon(
        "flashlight", "Flashlight", CHORES,
        listOf("torch", "light", "emergency", "dark"), R.drawable.task_icon_flashlight,
    ),
    TaskIcon(
        "electric-plug", "Electric plug", CHORES,
        listOf("charge", "power", "device", "socket"), R.drawable.task_icon_electric_plug,
    ),
    TaskIcon(
        "battery", "Battery", CHORES,
        listOf("charge", "replace", "device", "power"), R.drawable.task_icon_battery,
    ),
    TaskIcon(
        "low-battery", "Low battery", CHORES,
        listOf("charge", "empty", "dying", "power"), R.drawable.task_icon_low_battery,
    ),
    TaskIcon(
        "file-cabinet", "File cabinet", CHORES,
        listOf("organise", "documents", "admin", "storage"), R.drawable.task_icon_file_cabinet,
    ),

    // Work & study
    TaskIcon("book", "Book", WORK_STUDY, listOf("read", "study"), R.drawable.task_icon_book),
    TaskIcon("books", "Books", WORK_STUDY, listOf("study", "library", "reading", "stack"), R.drawable.task_icon_books),
    TaskIcon(
        "reading", "Open book", WORK_STUDY,
        listOf("read", "story", "open book", "study"), R.drawable.task_icon_reading,
    ),
    TaskIcon("laptop", "Laptop", WORK_STUDY, listOf("computer", "work", "study"), R.drawable.task_icon_laptop),
    TaskIcon(
        "desktop", "Desktop", WORK_STUDY,
        listOf("computer", "pc", "monitor", "work"), R.drawable.task_icon_desktop,
    ),
    TaskIcon("pencil", "Pencil", WORK_STUDY, listOf("write", "study", "homework"), R.drawable.task_icon_pencil),
    TaskIcon("pen", "Pen", WORK_STUDY, listOf("write", "journal", "notes"), R.drawable.task_icon_pen),
    TaskIcon("crayon", "Crayon", WORK_STUDY, listOf("draw", "art", "colour", "kids"), R.drawable.task_icon_crayon),
    TaskIcon(
        "writing-hand", "Writing hand", WORK_STUDY,
        listOf("write", "note", "signature", "handwriting"), R.drawable.task_icon_writing_hand,
    ),
    TaskIcon(
        "paintbrush", "Paintbrush", WORK_STUDY,
        listOf("paint", "art", "creative", "brush"), R.drawable.task_icon_paintbrush,
    ),
    TaskIcon(
        "calendar", "Calendar", WORK_STUDY,
        listOf("schedule", "plan", "date", "organise"), R.drawable.task_icon_calendar,
    ),
    TaskIcon(
        "clipboard", "Clipboard", WORK_STUDY,
        listOf("list", "tasks", "admin", "checklist"), R.drawable.task_icon_clipboard,
    ),
    TaskIcon(
        "memo", "Memo", WORK_STUDY,
        listOf("note", "notes", "write", "to-do", "journal", "diary"), R.drawable.task_icon_memo,
    ),
    TaskIcon(
        "ledger", "Ledger", WORK_STUDY,
        listOf("accounts", "finance", "record", "log"), R.drawable.task_icon_ledger,
    ),
    TaskIcon("folder", "Folder", WORK_STUDY, listOf("file", "organise", "documents"), R.drawable.task_icon_folder),
    TaskIcon(
        "briefcase", "Briefcase", WORK_STUDY,
        listOf("work", "office", "job", "bag"), R.drawable.task_icon_briefcase,
    ),
    TaskIcon("backpack", "Backpack", WORK_STUDY, listOf("school", "bag", "pack"), R.drawable.task_icon_backpack),
    TaskIcon(
        "graduation", "Graduation", WORK_STUDY,
        listOf("school", "study", "degree", "learn"), R.drawable.task_icon_graduation,
    ),
    TaskIcon(
        "microscope", "Microscope", WORK_STUDY,
        listOf("science", "lab", "study", "research"), R.drawable.task_icon_microscope,
    ),
    TaskIcon(
        "telescope", "Telescope", WORK_STUDY,
        listOf("stars", "astronomy", "look", "science", "space"), R.drawable.task_icon_telescope,
    ),
    TaskIcon(
        "compass", "Compass", WORK_STUDY,
        listOf("navigate", "direction", "explore", "outdoor"), R.drawable.task_icon_compass,
    ),
    TaskIcon(
        "balance-scale", "Balance scale", WORK_STUDY,
        listOf("law", "justice", "weigh", "decide"), R.drawable.task_icon_balance_scale,
    ),
    TaskIcon(
        "hourglass", "Hourglass", WORK_STUDY,
        listOf("time", "wait", "timer", "deadline"), R.drawable.task_icon_hourglass,
    ),
    TaskIcon("email", "Email", WORK_STUDY, listOf("inbox", "message", "mail", "envelope"), R.drawable.task_icon_email),
    TaskIcon(
        "newspaper", "Newspaper", WORK_STUDY,
        listOf("news", "read", "current events"), R.drawable.task_icon_newspaper,
    ),
    TaskIcon(
        "camera", "Camera", WORK_STUDY,
        listOf("photo", "picture", "capture", "memories"), R.drawable.task_icon_camera,
    ),

    // Outdoors & pets
    TaskIcon("dog", "Dog", OUTDOORS_PETS, listOf("pet", "walk dog"), R.drawable.task_icon_dog),
    TaskIcon("cat", "Cat", OUTDOORS_PETS, listOf("pet", "kitten", "feed"), R.drawable.task_icon_cat),
    TaskIcon("rabbit", "Rabbit", OUTDOORS_PETS, listOf("pet", "bunny", "feed"), R.drawable.task_icon_rabbit),
    TaskIcon("fish", "Fish", OUTDOORS_PETS, listOf("pet", "aquarium", "feed", "tank"), R.drawable.task_icon_fish),
    TaskIcon("bone", "Bone", OUTDOORS_PETS, listOf("dog", "pet", "treat", "feed"), R.drawable.task_icon_bone),
    TaskIcon(
        "rainbow", "Rainbow", OUTDOORS_PETS,
        listOf("colour", "weather", "outdoor", "sky"), R.drawable.task_icon_rainbow,
    ),
    TaskIcon(
        "wave", "Wave", OUTDOORS_PETS,
        listOf("sea", "ocean", "swim", "outdoor", "beach"), R.drawable.task_icon_wave,
    ),
    TaskIcon(
        "desert-island", "Desert island", OUTDOORS_PETS,
        listOf("beach", "island", "holiday", "paradise"), R.drawable.task_icon_desert_island,
    ),
    TaskIcon(
        "beach-umbrella", "Beach umbrella", OUTDOORS_PETS,
        listOf("beach", "sun", "holiday", "relax"), R.drawable.task_icon_beach_umbrella,
    ),
    TaskIcon(
        "camping", "Camping", OUTDOORS_PETS,
        listOf("tent", "outdoor", "nature", "hike"), R.drawable.task_icon_camping,
    ),
    TaskIcon("tree", "Tree", OUTDOORS_PETS, listOf("nature", "outdoor", "garden", "park"), R.drawable.task_icon_tree),
    TaskIcon(
        "evergreen", "Evergreen", OUTDOORS_PETS,
        listOf("tree", "pine", "nature", "forest"), R.drawable.task_icon_evergreen,
    ),
    TaskIcon(
        "potted-plant", "Potted plant", OUTDOORS_PETS,
        listOf("plant", "water", "indoor", "pot"), R.drawable.task_icon_potted_plant,
    ),
    TaskIcon(
        "seedling", "Seedling", OUTDOORS_PETS,
        listOf("garden", "plant", "grow", "sprout"), R.drawable.task_icon_seedling,
    ),
    TaskIcon("herb", "Herb", OUTDOORS_PETS, listOf("plant", "garden", "green", "grow"), R.drawable.task_icon_herb),
    TaskIcon(
        "sunflower", "Sunflower", OUTDOORS_PETS,
        listOf("flower", "garden", "grow"), R.drawable.task_icon_sunflower,
    ),
    TaskIcon(
        "cherry-blossom", "Cherry blossom", OUTDOORS_PETS,
        listOf("flower", "spring", "garden", "pink"), R.drawable.task_icon_cherry_blossom,
    ),
    TaskIcon(
        "tulip", "Tulip", OUTDOORS_PETS,
        listOf("flower", "garden", "plant", "spring"), R.drawable.task_icon_tulip,
    ),

    // Relax & wellbeing
    TaskIcon(
        "music", "Music", RELAX_WELLBEING,
        listOf("listen", "song", "audio", "melody"), R.drawable.task_icon_music,
    ),
    TaskIcon(
        "headphones", "Headphones", RELAX_WELLBEING,
        listOf("music", "listen", "workout", "audio"), R.drawable.task_icon_headphones,
    ),
    TaskIcon(
        "microphone", "Microphone", RELAX_WELLBEING,
        listOf("sing", "karaoke", "record", "speak"), R.drawable.task_icon_microphone,
    ),
    TaskIcon(
        "studio-mic", "Studio mic", RELAX_WELLBEING,
        listOf("record", "podcast", "sing", "microphone"), R.drawable.task_icon_studio_mic,
    ),
    TaskIcon(
        "piano", "Piano", RELAX_WELLBEING,
        listOf("music", "practice", "instrument", "keyboard"), R.drawable.task_icon_piano,
    ),
    TaskIcon(
        "guitar", "Guitar", RELAX_WELLBEING,
        listOf("music", "practice", "instrument", "play"), R.drawable.task_icon_guitar,
    ),
    TaskIcon(
        "saxophone", "Saxophone", RELAX_WELLBEING,
        listOf("music", "jazz", "instrument", "play"), R.drawable.task_icon_saxophone,
    ),
    TaskIcon(
        "trumpet", "Trumpet", RELAX_WELLBEING,
        listOf("music", "brass", "instrument", "play"), R.drawable.task_icon_trumpet,
    ),
    TaskIcon(
        "violin", "Violin", RELAX_WELLBEING,
        listOf("music", "strings", "instrument", "classical"), R.drawable.task_icon_violin,
    ),
    TaskIcon(
        "banjo", "Banjo", RELAX_WELLBEING,
        listOf("music", "country", "instrument", "play"), R.drawable.task_icon_banjo,
    ),
    TaskIcon(
        "drum", "Drum", RELAX_WELLBEING,
        listOf("music", "beat", "percussion", "practice"), R.drawable.task_icon_drum,
    ),
    TaskIcon("tv", "TV", RELAX_WELLBEING, listOf("television", "watch", "show"), R.drawable.task_icon_tv),
    TaskIcon(
        "movie", "Movie", RELAX_WELLBEING,
        listOf("film", "watch", "cinema", "clapper"), R.drawable.task_icon_movie,
    ),
    TaskIcon(
        "ticket", "Ticket", RELAX_WELLBEING,
        listOf("event", "show", "cinema", "concert"), R.drawable.task_icon_ticket,
    ),
    TaskIcon(
        "tickets", "Tickets", RELAX_WELLBEING,
        listOf("event", "concert", "admission", "show"), R.drawable.task_icon_tickets,
    ),
    TaskIcon(
        "ferris-wheel", "Ferris wheel", RELAX_WELLBEING,
        listOf("fun", "fair", "amusement", "ride"), R.drawable.task_icon_ferris_wheel,
    ),
    TaskIcon(
        "video-game", "Video game", RELAX_WELLBEING,
        listOf("gaming", "controller", "play", "console"), R.drawable.task_icon_video_game,
    ),
    TaskIcon(
        "art-palette", "Art palette", RELAX_WELLBEING,
        listOf("paint", "draw", "creative", "art"), R.drawable.task_icon_art_palette,
    ),
    TaskIcon(
        "puzzle", "Puzzle", RELAX_WELLBEING,
        listOf("jigsaw", "brain", "problem solving"), R.drawable.task_icon_puzzle,
    ),
    TaskIcon(
        "chess", "Chess", RELAX_WELLBEING,
        listOf("strategy", "game", "board game", "think"), R.drawable.task_icon_chess,
    ),
    TaskIcon("dice", "Dice", RELAX_WELLBEING, listOf("game", "board game", "play", "roll"), R.drawable.task_icon_dice),
    TaskIcon(
        "teddy-bear", "Teddy bear", RELAX_WELLBEING,
        listOf("toy", "sleep", "kids", "comfort"), R.drawable.task_icon_teddy_bear,
    ),
    TaskIcon(
        "dancing", "Dancing", RELAX_WELLBEING,
        listOf("dance", "movement", "fun", "party"), R.drawable.task_icon_dancing,
    ),
    TaskIcon("phone", "Phone", RELAX_WELLBEING, listOf("mobile", "call", "screen time"), R.drawable.task_icon_phone),
    TaskIcon(
        "phone-off", "Phone off", RELAX_WELLBEING,
        listOf("no phone", "digital detox", "focus", "screen time"), R.drawable.task_icon_phone_off,
    ),
    TaskIcon(
        "candle", "Candle", RELAX_WELLBEING,
        listOf("relax", "calm", "evening", "unwind"), R.drawable.task_icon_candle,
    ),
    TaskIcon(
        "couch", "Couch", RELAX_WELLBEING,
        listOf("sofa", "rest", "relax", "unwind", "lounge"), R.drawable.task_icon_couch,
    ),
    TaskIcon("target", "Target", RELAX_WELLBEING, listOf("goal", "aim", "focus", "darts"), R.drawable.task_icon_target),
    TaskIcon(
        "trophy", "Trophy", RELAX_WELLBEING,
        listOf("win", "achievement", "goal", "reward"), R.drawable.task_icon_trophy,
    ),
    TaskIcon(
        "gift", "Gift", RELAX_WELLBEING,
        listOf("present", "birthday", "surprise", "buy"), R.drawable.task_icon_gift,
    ),
    TaskIcon(
        "folded-hands", "Folded hands", RELAX_WELLBEING,
        listOf("pray", "thank you", "meditation", "grateful"), R.drawable.task_icon_folded_hands,
    ),
    TaskIcon(
        "mending-heart", "Mending heart", RELAX_WELLBEING,
        listOf("heal", "recovery", "self-care", "care", "love"), R.drawable.task_icon_mending_heart,
    ),

    // Finance & admin
    TaskIcon(
        "credit-card", "Credit card", FINANCE_ADMIN,
        listOf("pay", "bills", "payment", "bank"), R.drawable.task_icon_credit_card,
    ),
    TaskIcon(
        "money-bag", "Money bag", FINANCE_ADMIN,
        listOf("budget", "savings", "finance", "cash"), R.drawable.task_icon_money_bag,
    ),
    TaskIcon(
        "dollar-bill", "Dollar bill", FINANCE_ADMIN,
        listOf("money", "cash", "pay", "budget"), R.drawable.task_icon_dollar_bill,
    ),
    TaskIcon("coin", "Coin", FINANCE_ADMIN, listOf("money", "savings", "cash", "spend"), R.drawable.task_icon_coin),
    TaskIcon(
        "chart-up", "Chart up", FINANCE_ADMIN,
        listOf("growth", "increase", "trend", "stats"), R.drawable.task_icon_chart_up,
    ),
    TaskIcon(
        "chart-down", "Chart down", FINANCE_ADMIN,
        listOf("decline", "decrease", "trend", "stats"), R.drawable.task_icon_chart_down,
    ),
    TaskIcon(
        "bar-chart", "Bar chart", FINANCE_ADMIN,
        listOf("stats", "data", "graph", "analytics"), R.drawable.task_icon_bar_chart,
    ),
    TaskIcon(
        "mailbox", "Mailbox", FINANCE_ADMIN,
        listOf("mail", "letters", "post", "check"), R.drawable.task_icon_mailbox,
    ),
    TaskIcon(
        "spiral-notepad", "Spiral notepad", FINANCE_ADMIN,
        listOf("notes", "list", "admin", "planning"), R.drawable.task_icon_spiral_notepad,
    ),
    TaskIcon(
        "pushpin", "Pushpin", FINANCE_ADMIN,
        listOf("pin", "note", "reminder", "important"), R.drawable.task_icon_pushpin,
    ),

    // Health
    TaskIcon(
        "stethoscope", "Stethoscope", HEALTH,
        listOf("doctor", "medical", "check-up", "health"), R.drawable.task_icon_stethoscope,
    ),
    TaskIcon(
        "hospital", "Hospital", HEALTH,
        listOf("medical", "doctor", "emergency", "health"), R.drawable.task_icon_hospital,
    ),
    TaskIcon(
        "bandage", "Bandage", HEALTH,
        listOf("wound", "injury", "first aid", "care"), R.drawable.task_icon_bandage,
    ),
    TaskIcon(
        "syringe", "Syringe", HEALTH,
        listOf("injection", "vaccine", "medical", "shot"), R.drawable.task_icon_syringe,
    ),
    TaskIcon("pill", "Pill", HEALTH, listOf("medication", "medicine", "vitamins"), R.drawable.task_icon_pill),
    TaskIcon(
        "thermometer", "Thermometer", HEALTH,
        listOf("temperature", "fever", "sick", "check"), R.drawable.task_icon_thermometer,
    ),
    TaskIcon("heart", "Heart", HEALTH, listOf("love", "health", "cardio", "wellbeing"), R.drawable.task_icon_heart),
    TaskIcon(
        "brain", "Brain", HEALTH,
        listOf("think", "mind", "mental health", "cognitive"), R.drawable.task_icon_brain,
    ),
    TaskIcon("eye", "Eye", HEALTH, listOf("vision", "sight", "drops", "check"), R.drawable.task_icon_eye),
    TaskIcon("ear", "Ear", HEALTH, listOf("hearing", "listen", "check"), R.drawable.task_icon_ear),
    TaskIcon("foot", "Foot", HEALTH, listOf("feet", "podiatry", "walk", "massage"), R.drawable.task_icon_foot),
    TaskIcon("mouth", "Mouth", HEALTH, listOf("oral health", "dental", "speak"), R.drawable.task_icon_mouth),
    TaskIcon("tongue", "Tongue", HEALTH, listOf("taste", "oral health", "check"), R.drawable.task_icon_tongue),
    TaskIcon("droplet", "Droplet", HEALTH, listOf("water", "hydrate", "drops", "liquid"), R.drawable.task_icon_droplet),
    TaskIcon(
        "blood-drop", "Blood drop", HEALTH,
        listOf("blood test", "donation", "medical"), R.drawable.task_icon_blood_drop,
    ),
    TaskIcon(
        "medical-mask", "Medical mask", HEALTH,
        listOf("mask", "sick", "protect", "covid"), R.drawable.task_icon_medical_mask,
    ),
    TaskIcon(
        "test-tube", "Test tube", HEALTH,
        listOf("lab", "blood test", "science", "medical"), R.drawable.task_icon_test_tube,
    ),

    // Clothing
    TaskIcon(
        "glasses", "Glasses", CLOTHING,
        listOf("eyewear", "vision", "reading glasses", "spectacles"), R.drawable.task_icon_glasses,
    ),
    TaskIcon(
        "sunglasses", "Sunglasses", CLOTHING,
        listOf("eyewear", "sun", "shades", "cool"), R.drawable.task_icon_sunglasses,
    ),
    TaskIcon(
        "t-shirt", "T-shirt", CLOTHING,
        listOf("clothes", "wear", "dress", "casual"), R.drawable.task_icon_t_shirt,
    ),
    TaskIcon(
        "womens-clothes", "Women's clothes", CLOTHING,
        listOf("blouse", "top", "clothes", "wear"), R.drawable.task_icon_womens_clothes,
    ),
    TaskIcon("dress", "Dress", CLOTHING, listOf("clothes", "outfit", "fashion", "wear"), R.drawable.task_icon_dress),
    TaskIcon("jeans", "Jeans", CLOTHING, listOf("trousers", "clothes", "wear", "denim"), R.drawable.task_icon_jeans),
    TaskIcon("shorts", "Shorts", CLOTHING, listOf("clothes", "summer", "casual", "wear"), R.drawable.task_icon_shorts),
    TaskIcon("socks", "Socks", CLOTHING, listOf("clothes", "feet", "wear"), R.drawable.task_icon_socks),
    TaskIcon(
        "handbag", "Handbag", CLOTHING,
        listOf("bag", "purse", "accessories", "carry"), R.drawable.task_icon_handbag,
    ),
    TaskIcon("purse", "Purse", CLOTHING, listOf("wallet", "money", "bag", "accessories"), R.drawable.task_icon_purse),
    TaskIcon(
        "clutch-bag", "Clutch bag", CLOTHING,
        listOf("bag", "evening", "accessories", "carry"), R.drawable.task_icon_clutch_bag,
    ),
    TaskIcon(
        "mens-shoe", "Men's shoe", CLOTHING,
        listOf("shoes", "footwear", "dress", "formal"), R.drawable.task_icon_mens_shoe,
    ),
    TaskIcon(
        "high-heel", "High heel", CLOTHING,
        listOf("heels", "shoes", "footwear", "fashion"), R.drawable.task_icon_high_heel,
    ),
    TaskIcon(
        "ring", "Ring", CLOTHING,
        listOf("wedding", "engagement", "jewellery", "accessory"), R.drawable.task_icon_ring,
    ),
    TaskIcon("gem", "Gem", CLOTHING, listOf("diamond", "jewellery", "precious", "accessory"), R.drawable.task_icon_gem),

    // Social & other
    TaskIcon(
        "family", "Family", SOCIAL_OTHER,
        listOf("family time", "kids", "parents", "together"), R.drawable.task_icon_family,
    ),
    TaskIcon("baby", "Baby", SOCIAL_OTHER, listOf("infant", "child", "newborn", "care"), R.drawable.task_icon_baby),
    TaskIcon(
        "feeding-baby", "Feeding baby", SOCIAL_OTHER,
        listOf("baby", "feed", "care", "infant", "bottle"), R.drawable.task_icon_feeding_baby,
    ),
    TaskIcon(
        "people-hugging", "People hugging", SOCIAL_OTHER,
        listOf("hug", "embrace", "connect", "comfort"), R.drawable.task_icon_people_hugging,
    ),
    TaskIcon(
        "group", "Group", SOCIAL_OTHER,
        listOf("people", "team", "community", "social"), R.drawable.task_icon_group,
    ),
    TaskIcon(
        "handshake", "Handshake", SOCIAL_OTHER,
        listOf("meeting", "agreement", "network", "deal"), R.drawable.task_icon_handshake,
    ),
    TaskIcon(
        "speech-bubble", "Speech bubble", SOCIAL_OTHER,
        listOf("chat", "talk", "message", "communicate"), R.drawable.task_icon_speech_bubble,
    ),
    TaskIcon(
        "megaphone", "Megaphone", SOCIAL_OTHER,
        listOf("announce", "shout", "share", "speak"), R.drawable.task_icon_megaphone,
    ),
    TaskIcon(
        "speaking-head", "Speaking head", SOCIAL_OTHER,
        listOf("talk", "speak", "voice", "present"), R.drawable.task_icon_speaking_head,
    ),
    TaskIcon(
        "telephone", "Telephone", SOCIAL_OTHER,
        listOf("call", "landline", "ring", "contact"), R.drawable.task_icon_telephone,
    ),
    TaskIcon(
        "telephone-receiver", "Telephone receiver", SOCIAL_OTHER,
        listOf("call", "phone", "contact", "ring"), R.drawable.task_icon_telephone_receiver,
    ),
    TaskIcon(
        "globe", "Globe", SOCIAL_OTHER,
        listOf("world", "internet", "international", "travel"), R.drawable.task_icon_globe,
    ),
    TaskIcon(
        "globe-meridians", "Globe with meridians", SOCIAL_OTHER,
        listOf("world", "internet", "international", "travel"), R.drawable.task_icon_globe_meridians,
    ),
    TaskIcon(
        "airplane", "Airplane", SOCIAL_OTHER,
        listOf("fly", "travel", "holiday", "flight"), R.drawable.task_icon_airplane,
    ),
    TaskIcon("taxi", "Taxi", SOCIAL_OTHER, listOf("cab", "ride", "transport", "travel"), R.drawable.task_icon_taxi),
    TaskIcon("bus", "Bus", SOCIAL_OTHER, listOf("commute", "transport", "travel", "public"), R.drawable.task_icon_bus),
    TaskIcon(
        "trolleybus", "Trolleybus", SOCIAL_OTHER,
        listOf("commute", "transport", "electric", "bus"), R.drawable.task_icon_trolleybus,
    ),
    TaskIcon(
        "railway-car", "Railway car", SOCIAL_OTHER,
        listOf("train", "commute", "rail", "transport"), R.drawable.task_icon_railway_car,
    ),
    TaskIcon(
        "tram", "Tram", SOCIAL_OTHER,
        listOf("light rail", "commute", "transport", "city"), R.drawable.task_icon_tram,
    ),
    TaskIcon(
        "traffic-light", "Traffic light", SOCIAL_OTHER,
        listOf("drive", "road", "commute", "signal"), R.drawable.task_icon_traffic_light,
    ),
    TaskIcon(
        "church", "Church", SOCIAL_OTHER,
        listOf("religion", "pray", "worship", "Sunday"), R.drawable.task_icon_church,
    ),
    TaskIcon(
        "synagogue", "Synagogue", SOCIAL_OTHER,
        listOf("Jewish", "religion", "pray", "worship"), R.drawable.task_icon_synagogue,
    ),
    TaskIcon(
        "mosque", "Mosque", SOCIAL_OTHER,
        listOf("Islam", "religion", "pray", "worship"), R.drawable.task_icon_mosque,
    ),
    TaskIcon(
        "hindu-temple", "Hindu temple", SOCIAL_OTHER,
        listOf("Hindu", "religion", "pray", "worship"), R.drawable.task_icon_hindu_temple,
    ),
)
