import { LevelData } from "./types";

export const LEVEL_DEFINITIONS: Record<string, LevelData> = {
  school: {
    id: "school",
    title: "GROWING UP IN INDIA",
    age: "HERO_AGE_10",
    length: 5300,
    speed: 155,
    verticalCompression: 0,
    palette: {
      skyTop: "#38bdf8",
      skyBottom: "#bae6fd",
      ground: "#4d7c0f",
      groundAccent: "#65a30d",
      ambientFilter: "none"
    },
    events: [
      // Scene 1.1 First Steps & Childhood in India
      {
        id: "school_banner_start",
        x: 300,
        type: "CAPTION",
        text: "I was 10 when I first heard people talking.",
        subText: "Words whispered across school benches in India that nobody explained.",
        duration: 4.8,
        style: "chalk"
      },
      {
        id: "school_bag_01",
        x: 650,
        type: "OBSTACLE",
        collision: "jump",
        width: 32,
        height: 38,
        label: "SCHOOL BAG"
      },
      {
        id: "school_banner_duck",
        x: 1050,
        type: "OBSTACLE",
        collision: "duck",
        width: 68,
        height: 44,
        yOffset: 46,
        label: "SPORTS BANNER"
      },

      // Scene 1.2 The Question (Choice)
      {
        id: "school_question_children",
        x: 1450,
        type: "ENVIRONMENT",
        sceneId: "school_kids"
      },
      {
        id: "school_playground_choice",
        x: 1550,
        type: "CHOICE",
        text: "Classmates asked: \"Which Bollywood hero do you want to marry?\"",
        options: [
          {
            id: "honest",
            label: "BE HONEST",
            actionText: "\"None of them. I'd rather stay by myself or with my best friend.\"",
            responseTexts: [
              "\"Haww! That's so strange,\" they laughed.",
              "A quiet spark of honesty stayed lit inside me."
            ]
          },
          {
            id: "conformed",
            label: "PLAY ALONG",
            actionText: "\"Shah Rukh Khan, obviously!\"",
            responseTexts: [
              "\"Good choice!\" they clapped.",
              "I smiled back, but felt a strange weight settle into my chest."
            ]
          }
        ],
        style: "chalk"
      },
      {
        id: "school_choice_honest_after",
        x: 1850,
        type: "CAPTION",
        text: "I didn't fit their mould. But I wasn't pretending.",
        duration: 3.8,
        style: "chalk",
        condition: (m) => m.schoolChoice === "honest"
      },
      {
        id: "school_choice_conformed_after",
        x: 1850,
        type: "CAPTION",
        text: "It was easier to recite the script expected of an Indian daughter. But suffocating.",
        duration: 3.8,
        style: "chalk",
        condition: (m) => m.schoolChoice === "conformed"
      },

      // Scene 1.3 Her
      {
        id: "school_her_appear",
        x: 2150,
        type: "COMPANION",
        companionAction: "appear"
      },
      {
        id: "school_her_notice",
        x: 2340,
        type: "COMPANION",
        companionAction: "look_back"
      },
      {
        id: "school_her_thought",
        x: 2420,
        type: "CAPTION",
        text: "A girl in my class with short hair and a warm smile.",
        subText: "Why did my heart race whenever she walked by?",
        duration: 4.2,
        style: "chalk"
      },

      // Scene 1.4 Adolescence & Fear of Discovery
      {
        id: "school_trans_age",
        x: 2750,
        type: "CAPTION",
        text: "I was getting older. Society around me was rigid.",
        subText: "Every family gathering had questions about shaadi and boys.",
        duration: 4.5,
        style: "chalk"
      },

      // Scene 1.5 The Taboo & Slurs
      {
        id: "school_graffiti_gay",
        x: 3100,
        type: "ENVIRONMENT",
        sceneId: "graffiti_gay"
      },
      {
        id: "school_gay_word",
        x: 3180,
        type: "CAPTION",
        text: "I heard relatives and classmates mock queerness as 'unnatural' or 'Western'.",
        subText: "People laughed when they said it. I swallowed hard and stayed silent.",
        duration: 4.5,
        style: "chalk"
      },
      {
        id: "school_social_obs",
        x: 3450,
        type: "OBSTACLE",
        collision: "jump",
        width: 58,
        height: 38,
        label: "\"LOG KYA KAHENGE\""
      },

      // Scene 1.6 The Sanctuary: Late Night Wattpad
      {
        id: "school_bedroom_enter",
        x: 3750,
        type: "ENVIRONMENT",
        sceneId: "bedroom_night"
      },
      {
        id: "wattpad_intro_caption",
        x: 3820,
        type: "CAPTION",
        text: "Late at night under the rajai, glowing screen hidden in the dark.",
        subText: "In a world where no one like me existed in textbooks, I found Wattpad.",
        duration: 5.0,
        style: "chalk"
      },
      {
        id: "wattpad_search_obs",
        x: 4000,
        type: "OBSTACLE",
        collision: "jump",
        width: 48,
        height: 34,
        label: "WATTPAD"
      },
      {
        id: "wattpad_reading_caption",
        x: 4120,
        type: "CAPTION",
        text: "I read wlw and queer fanfiction—stories of girls who held hands freely.",
        subText: "I told myself I just liked reading. But deep down, I was searching for proof that I could exist.",
        duration: 5.2,
        style: "chalk"
      },
      {
        id: "wattpad_fandom_obs",
        x: 4280,
        type: "OBSTACLE",
        collision: "duck",
        width: 58,
        height: 36,
        yOffset: 48,
        label: "FANFIC"
      },

      // Positive Life Event: Finding a fellow queer friend online!
      {
        id: "school_wattpad_friend",
        x: 4480,
        type: "RESOLUTION",
        text: "A comment on my Wattpad reading list: 'Hey, I'm from Delhi too. You're not alone.'",
        subText: "✦ Found a fellow queer soul: gained +1 Courage Point & relieved strain.",
        duration: 5.0,
        style: "chalk"
      },
      {
        id: "school_friend_obs",
        x: 4680,
        type: "OBSTACLE",
        collision: "none",
        width: 48,
        height: 36,
        label: "FELLOW QUEER"
      },

      // Scene 1.7 Whispers & Escaping to College
      {
        id: "school_rumour_bubble",
        x: 4850,
        type: "CAPTION",
        text: "School ended. I packed my trunk for university.",
        subText: "\"I'm going to find my people. I won't hide forever.\"",
        duration: 4.5,
        style: "chalk"
      },

      // Transition to College
      {
        id: "trans_to_college",
        x: 5200,
        type: "TRANSITION",
        text: "COLLEGE"
      }
    ]
  },

  college: {
    id: "college",
    title: "COLLEGE & DISCOVERY",
    age: "HERO_COLLEGE",
    length: 5300,
    speed: 160,
    verticalCompression: 0,
    palette: {
      skyTop: "#60a5fa",
      skyBottom: "#e0f2fe",
      ground: "#64748b",
      groundAccent: "#94a3b8",
      ambientFilter: "none"
    },
    events: [
      // Scene 2.1 New Life on Campus
      {
        id: "college_new_person",
        x: 350,
        type: "CAPTION",
        text: "Away from home, campus smelled of gulmohar trees and fresh rain.",
        subText: "I could start defining who I wanted to be.",
        duration: 4.2,
        style: "sticky"
      },

      // Scene 2.2 Queer Collective Poster
      {
        id: "college_poster_env",
        x: 800,
        type: "ENVIRONMENT",
        sceneId: "queer_collective_poster"
      },
      {
        id: "college_poster_text",
        x: 900,
        type: "CAPTION",
        text: "A handwritten flyer pinned on the library corkboard: 'Queer-Straight Alliance meeting tonight.'",
        subText: "My throat went dry. I tore off a phone number strip with trembling fingers.",
        duration: 4.8,
        style: "sticky"
      },

      // Scene 2.3 The Message
      {
        id: "college_message_event",
        x: 1350,
        type: "HOLD",
        holdDuration: 1.8,
        holdLabel: "HER: \"Are you free after lecture?\"",
        text: "It took me an hour to reply: \"Yes, chai stall outside gate 3?\"",
        subText: "My hands were shaking as I pressed send.",
        style: "sticky"
      },

      // Scene 2.4 Hiding Her Name
      {
        id: "college_name_event",
        x: 1850,
        type: "SCENE",
        sceneId: "typing_name",
        text: "On my phone, I saved her contact with a boy's name.",
        subText: "Just in case my parents called or snooped. The reflex to stay guarded was second nature.",
        duration: 4.8,
        style: "sticky"
      },

      // Scene 2.5 Companion Appears
      {
        id: "college_hand_companion",
        x: 2350,
        type: "COMPANION",
        companionAction: "reach_hand"
      },

      // Choice: To Hold Hands or Not!
      {
        id: "college_hand_choice",
        x: 2500,
        type: "CHOICE",
        text: "Under the shadow of the banyan tree, Maya reaches out and offers her hand.",
        options: [
          {
            id: "hold_hand",
            label: "HOLD HER HAND",
            actionText: "Intertwined your fingers with hers, smiling gently.",
            responseTexts: [
              "Maya's eyes lit up with warm relief. Her grip tightened happily.",
              "For the first time on campus, you walked hand in hand."
            ]
          },
          {
            id: "pull_away",
            label: "DON'T HOLD HAND",
            actionText: "Hesitated and tucked your hands firmly into your jacket pockets.",
            responseTexts: [
              "Maya slowly withdrew her hand. A shadow of disappointment crossed her face.",
              "She walked beside you quietly, keeping a hurt distance."
            ]
          }
        ],
        style: "sticky"
      },

      // Branching reflection on hand-holding
      {
        id: "college_branch_held",
        x: 2850,
        type: "CAPTION",
        text: "Her palm was warm. Despite the stares of students on the benches, we held on.",
        duration: 4.0,
        style: "sticky",
        condition: (m) => m.heldHandCollege === true
      },
      {
        id: "college_branch_declined",
        x: 2850,
        type: "CAPTION",
        text: "Maya walked with her head down. I wanted to reach back out, but fear froze my fingers.",
        duration: 4.0,
        style: "sticky",
        condition: (m) => m.declinedHandCollege === true
      },

      // Scene 2.6 Social Question
      {
        id: "college_friends_question",
        x: 3200,
        type: "CHOICE",
        text: "Hostel mates sitting by the canteen called out: \"Are you two together?\"",
        options: [
          {
            id: "stop",
            label: "STAND TOGETHER",
            actionText: "Looked at Maya and answered: \"Yes. We are together.\"",
            responseTexts: [
              "\"Maya beamed, squeezing your shoulder with pride.\"",
              "The whispers were loud, but your shared courage was louder."
            ]
          },
          {
            id: "move_on",
            label: "DEFLECT",
            actionText: "Laughed awkwardly: \"No yaar, just studying for exams.\"",
            responseTexts: [
              "Maya's smile faded completely. She bit her lip and looked away.",
              "A bitter silence fell between you."
            ]
          }
        ],
        style: "sticky"
      },

      // Scene 2.7 Pressure & Societal Labels
      {
        id: "college_loud_01",
        x: 3600,
        type: "OBSTACLE",
        collision: "jump",
        width: 58,
        height: 38,
        label: "TOO LOUD"
      },
      {
        id: "college_loud_02",
        x: 3900,
        type: "OBSTACLE",
        collision: "duck",
        width: 64,
        height: 40,
        yOffset: 48,
        label: "TOO MUCH"
      },
      {
        id: "college_loud_03",
        x: 4200,
        type: "OBSTACLE",
        collision: "jump",
        width: 68,
        height: 38,
        label: "SANSKAAR"
      },

      // POSITIVE LIFE EVENT: 2018 Section 377 Decriminalization Judgement!
      {
        id: "college_section_377_resolution",
        x: 4500,
        type: "RESOLUTION",
        text: "BREAKING NEWS: Supreme Court of India strikes down Section 377!",
        subText: "✦ Historic Judgement: Love is not a crime! Gained +1 Courage Point & relieved heavy strain.",
        duration: 5.2,
        style: "banner"
      },
      {
        id: "college_court_obs",
        x: 4720,
        type: "OBSTACLE",
        collision: "none",
        width: 54,
        height: 38,
        label: "SEC 377"
      },

      // Transition to Work
      {
        id: "trans_to_work",
        x: 5050,
        type: "TRANSITION",
        text: "WORK & EXPECTATIONS\nThen I entered the corporate world."
      }
    ]
  },

  work: {
    id: "work",
    title: "WORK & EXPECTATIONS",
    age: "HERO_WORK",
    length: 5300,
    speed: 160,
    verticalCompression: 0.15,
    palette: {
      skyTop: "#334155",
      skyBottom: "#64748b",
      ground: "#1e293b",
      groundAccent: "#334155",
      ambientFilter: "desaturate"
    },
    events: [
      // Scene 3.1 Corporate Indian Office
      {
        id: "work_q1",
        x: 450,
        type: "CAPTION",
        text: "Gurugram corporate tower. Fluorescent lights and glass cubicles.",
        subText: "Colleague at the coffee machine: \"Are you married yet? Any rishtas?\"",
        duration: 4.5,
        style: "office"
      },
      {
        id: "work_choice_colleague",
        x: 800,
        type: "CHOICE",
        text: "Colleague asks: \"Parents looking for someone for you? What's your type?\"",
        options: [
          {
            id: "answer",
            label: "BE TRUTHFUL",
            actionText: "\"Actually, I have a partner. Her name is Maya.\"",
            responseTexts: [
              "\"Oh! That's wonderful! She should join our team dinner!\"",
              "For the first time at work, you felt you could breathe freely."
            ]
          },
          {
            id: "keep_going",
            label: "DEFLECT",
            actionText: "\"Just focusing on my career and quarterly appraisals.\"",
            responseTexts: [
              "\"Sensible! Work first!\"",
              "You slipped back into your cubicle, hiding your life in silence."
            ]
          }
        ],
        style: "office"
      },

      // Scene 3.3 Branching
      {
        id: "work_branch_proud",
        x: 1300,
        type: "CAPTION",
        text: "I refused to live two separate lives. Speaking her name grounded me.",
        duration: 3.8,
        style: "office",
        condition: (m) => m.workChoice === "out_and_proud"
      },
      {
        id: "work_branch_retreated",
        x: 1300,
        type: "CAPTION",
        text: "I retreated inside my shell. Safe from gossip, but lonely.",
        duration: 3.8,
        style: "office",
        condition: (m) => m.workChoice === "retreated"
      },

      // Scene 3.4 Office Banter Obstacle
      {
        id: "work_boundary_obs",
        x: 1700,
        type: "OBSTACLE",
        collision: "jump",
        width: 55,
        height: 42,
        label: "\"CASUAL JOKES\""
      },
      {
        id: "work_boundary_caption_2",
        x: 1950,
        type: "CAPTION",
        text: "Office banter that treated queer people as punchlines.",
        subText: "I had to decide when to speak up and when to protect my peace.",
        duration: 4.2,
        style: "office"
      },

      // Scene 3.5 Hand-holding choice outside office
      {
        id: "work_hand_companion",
        x: 2350,
        type: "COMPANION",
        companionAction: "reach_hand"
      },
      {
        id: "work_hand_choice",
        x: 2500,
        type: "CHOICE",
        text: "Waiting for the metro after office, Maya reaches for your fingers under the streetlights.",
        options: [
          {
            id: "hold_hand",
            label: "HOLD HER HAND",
            actionText: "Took her hand firmly, walking side-by-side to the platform.",
            responseTexts: [
              "Maya smiled softly, leaning gently against your shoulder.",
              "The crowded metro station faded into gentle warmth."
            ]
          },
          {
            id: "dont_hold",
            label: "DON'T HOLD HAND",
            actionText: "Pulled your hand away, looking around nervously for coworkers.",
            responseTexts: [
              "Maya's smile dropped. She looked disappointed and walked ahead in silence.",
              "The distance between you felt heavier than the office day."
            ]
          }
        ],
        style: "office"
      },

      // Scene 3.6 Institutional Forms & Marriage Rights in India
      {
        id: "work_spouse_solid",
        x: 3000,
        type: "FORM_BARRIER",
        label: "INSURANCE FORM",
        width: 50,
        height: 180,
        bypassable: false,
        text: "Insurance nominee: 'SPOUSE ONLY (LEGAL MARRIAGE REQUIRED)'.",
        subText: "I often forget the law doesn't recognize our marriage. Until a form demands proof."
      },
      {
        id: "work_form_emergency",
        x: 3400,
        type: "FORM_BARRIER",
        label: "HOSPITAL FORM",
        subText: "EMERGENCY KIN: [ HUSBAND ] [ PARENT ] [ SIBLING ]",
        width: 55,
        height: 180,
        bypassable: false,
        text: "Some barriers aren't personal obstacles—they are institutional walls."
      },

      // POSITIVE EVENT: Community Queer Bookshop & Safe Space
      {
        id: "community_enter",
        x: 3850,
        type: "ENVIRONMENT",
        sceneId: "community_bookshop"
      },
      {
        id: "community_positive_resolution",
        x: 4000,
        type: "RESOLUTION",
        text: "Stepped into an indie queer community book cafe in Hauz Khas.",
        subText: "✦ Safe community haven: gained +1 Courage Point & strain lifted completely.",
        duration: 5.0,
        style: "chalk"
      },
      {
        id: "community_books_obs",
        x: 4200,
        type: "OBSTACLE",
        collision: "none",
        width: 54,
        height: 38,
        label: "QUEER BOOKSHOP"
      },
      {
        id: "community_welcome_note",
        x: 4350,
        type: "CAPTION",
        text: "Surrounded by books by Vikram Seth, Suniti Namjoshi, and fellow queer Indian writers.",
        subText: "The breath comes back. We belong here.",
        duration: 4.5,
        style: "chalk"
      },

      // Transition to March
      {
        id: "trans_to_march",
        x: 4800,
        type: "TRANSITION",
        text: "THE MARCH\nI stood with the people."
      }
    ]
  },

  march: {
    id: "march",
    title: "THE PRIDE MARCH",
    age: "HERO_MARCH",
    length: 5600,
    speed: 165,
    verticalCompression: 0,
    palette: {
      skyTop: "#f97316",
      skyBottom: "#fbbf24",
      ground: "#475569",
      groundAccent: "#64748b",
      ambientFilter: "golden"
    },
    events: [
      // Scene 4.1 Standing With the People (Full User Quote Integration)
      {
        id: "march_intro_quote_1",
        x: 350,
        type: "CAPTION",
        text: "I stood with the people. Some looked like me. Some dressed like me.",
        subText: "Some had the haircut I wanted. Some looked very different.",
        duration: 4.8,
        style: "banner"
      },
      {
        id: "march_intro_quote_2",
        x: 750,
        type: "CAPTION",
        text: "Some looked very comfortable in themselves, some looked like they hated how they looked, some wanted change.",
        subText: "But they all stood there. They all showed up in a march that people often do not understand and mock.",
        duration: 5.2,
        style: "banner"
      },

      // Scene 4.2 Protesters on the Sidewalk
      {
        id: "march_barrier_protest_1",
        x: 1200,
        type: "OBSTACLE",
        collision: "none",
        width: 140,
        height: 70,
        label: "PROTEST_BARRIER"
      },
      {
        id: "march_quote_controversial",
        x: 1280,
        type: "CAPTION",
        text: "Pride has been controversial for a really long time.",
        subText: "Too loud. Too vibrant. Too shiny. Too controversial. Too different. Too 'much'.",
        duration: 5.0,
        style: "muted"
      },

      // Scene 4.3 Standing There Being "Too Much"
      {
        id: "march_shatter_too_much",
        x: 1750,
        type: "TITLE_SHATTER",
        label: "TOO MUCH"
      },
      {
        id: "march_quote_stood_there",
        x: 1900,
        type: "CAPTION",
        text: "I stood there, being too much.",
        subText: "I wore a pin, I carried the pride flag and I smiled. My smile was too much.",
        duration: 5.0,
        style: "banner"
      },

      // Scene 4.4 Choice: How to carry yourself in the march
      {
        id: "march_barrier_choice",
        x: 2350,
        type: "CHOICE",
        text: "Sidewalk bystanders murmur behind police barricades at Barakhamba Road.",
        options: [
          {
            id: "community",
            label: "CARRY IT WITH PRIDE",
            actionText: "Held your head high, smiled at fellow marchers, and raised the rainbow flag.",
            responseTexts: [
              "\"I carried it with pride. My smile was too much. And that was beautiful.\"",
              "Dhol beats echoed against the high-rises. You were unbroken."
            ]
          },
          {
            id: "stand_tall",
            label: "LOCK ARMS WITH SISTERHOOD",
            actionText: "Joined hands with fellow queer people chanting slogans of freedom (Azaadi).",
            responseTexts: [
              "\"In our collective voices, individual fears melted away.\"",
              "Together, none of us could ever be dismissed as 'too much'."
            ]
          }
        ],
        style: "muted"
      },

      // Scene 4.5 Maya reaches out in the March
      {
        id: "march_her_appear",
        x: 2850,
        type: "COMPANION",
        companionAction: "reach_hand"
      },
      {
        id: "march_her_caption",
        x: 2950,
        type: "CAPTION",
        text: "Maya came walking through the sea of waving flags, wearing a matching pin.",
        duration: 4.0,
        style: "banner"
      },

      // Choice: Hold her hand openly in the Pride March
      {
        id: "march_hand_choice",
        x: 3200,
        type: "CHOICE",
        text: "In the middle of the crowded march, Maya extends her hand to you with hopeful eyes.",
        options: [
          {
            id: "hold_hand",
            label: "HOLD HER HAND",
            actionText: "Held her hand openly in broad daylight, fingers intertwined.",
            responseTexts: [
              "Maya smiled radiant with tears in her eyes, holding you tight.",
              "Two Indian girls holding hands on the streets of Delhi. Free."
            ]
          },
          {
            id: "dont_hold",
            label: "DON'T HOLD HAND",
            actionText: "Kept your hands down, still hesitant about public gaze.",
            responseTexts: [
              "Maya's shoulders slumped. She offered a brave smile, but looked hurt.",
              "She walked by your side, wishing for that hand to be held."
            ]
          }
        ],
        style: "banner"
      },

      // Scene 4.7 Holding hand outcome reflection
      {
        id: "march_branch_hand_held",
        x: 3550,
        type: "CAPTION",
        text: "Intertwined fingers on the open street. In broad daylight. No fear, no shadows.",
        duration: 4.5,
        style: "banner",
        condition: (m) => m.heldHandMarch === true
      },

      // Scene 4.8 Protesters silenced by celebration
      {
        id: "march_barrier_protest_2",
        x: 3950,
        type: "OBSTACLE",
        collision: "none",
        width: 150,
        height: 75,
        label: "PROTEST_BARRIER"
      },
      {
        id: "march_comment_3",
        x: 4050,
        type: "CAPTION",
        text: "Dholak drums and cheers rise, drowning the sidewalk whispers in pure joy.",
        subText: "We are not asking for permission to exist.",
        duration: 4.5,
        style: "muted"
      },

      // Scene 4.9 Full solidarity & The Big Question
      {
        id: "march_crowd_env",
        x: 4400,
        type: "ENVIRONMENT",
        sceneId: "march_crowd_parade"
      },
      {
        id: "march_solidarity_1",
        x: 4550,
        type: "CAPTION",
        text: "The world hasn't changed overnight. Society still questions us.",
        duration: 4.0,
        style: "banner"
      },
      {
        id: "march_solidarity_2",
        x: 4850,
        type: "CAPTION",
        text: "Who decided it was too much?",
        subText: "I carried it with pride.",
        duration: 5.0,
        style: "banner"
      },

      // Scene 4.10 Ending
      {
        id: "march_ending_trigger",
        x: 5450,
        type: "TRANSITION",
        text: "ENDING"
      }
    ]
  }
};
