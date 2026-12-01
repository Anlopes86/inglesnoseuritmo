(function installNewYorkTorontoConversationSpecial(globalScope) {
    'use strict';

    const expressions = [
        {
            term: 'To get around',
            meaning: 'To travel from place to place within a city.',
            example: 'We got around New York mostly by subway and on foot.',
            practice: 'It was easy to _____ _____ the downtown area by subway. → {gap}',
            answer: 'get around'
        },
        {
            term: 'Packed with people',
            meaning: 'Very crowded.',
            example: 'The platform was packed with people after the game.',
            practice: 'The train was _____ _____ _____ during the evening rush. → {gap}',
            answer: 'packed with people'
        },
        {
            term: 'To grab a bite',
            meaning: 'To have a quick meal.',
            example: 'We grabbed a bite before heading to the next stop.',
            practice: 'We had an hour before the train, so we stopped to _____ _____ _____. → {gap}',
            answer: 'grab a bite'
        },
        {
            term: 'Worth the wait',
            meaning: 'Good enough to make the time spent waiting feel worthwhile.',
            example: 'The view was worth the wait.',
            practice: 'The popular snack spot had a long line, but it was _____ _____ _____. → {gap}',
            answer: 'worth the wait'
        },
        {
            term: 'A short walk from',
            meaning: 'Not far away on foot.',
            example: 'The restaurant was a short walk from the station.',
            practice: 'Our hotel was _____ _____ _____ the subway entrance. → {gap}',
            answer: 'a short walk from'
        },
        {
            term: 'Running out of time',
            meaning: 'Having very little time left to do something.',
            example: 'We were running out of time before the last train.',
            practice: 'We wanted one more stop, but we were _____ _____ _____ _____. → {gap}',
            answer: 'running out of time'
        }
    ];

    const lesson = {
        label: 'Travel Special',
        title: 'Beyond the Postcard',
        icon: 'fa-city',
        accent: 'cyan',
        warmupTitle: 'Warm-up: The Moments That Made the Trip',
        warmupIntro: 'Start with the moments you remember without looking at a photo or an itinerary.',
        warmups: [
            'What is in your number one spot from the whole trip, and what happened in that moment?',
            'Which part of New York surprised you most once you were there?',
            'What did you bring with you that turned out to be especially useful?',
            'Which meal or snack from the trip would you happily have again, and where did you have it?'
        ],
        expressions,
        songs: [
            {
                title: "If I Can't Have You",
                artist: 'Shawn Mendes',
                spotifyId: '6LsAAHotRLMOHfCsSfYCsz',
                angle: 'Listen, then think about the people you met and the pace of everyday life in Toronto.',
                discussionTitle: 'Toronto: People and Local Life',
                questions: [
                    'What was your first impression of Toronto when you arrived?',
                    'Was there someone in Toronto—a local, staff member, or another visitor—you still remember? What happened?',
                    'Did you spend an evening out in Toronto? What do you remember about the atmosphere? If not, what would you have liked to do?',
                    'Which city felt easier to connect with people in, New York or Toronto? What moment gave you that impression?'
                ]
            },
            {
                title: 'Welcome to New York',
                artist: 'Taylor Swift',
                spotifyId: '10nqz67NQWWa7XPq7ycihi',
                angle: 'After this song, take the conversation back to New York at night.',
                discussionTitle: 'New York After Dark',
                questions: [
                    'What did you do—or wish you had done—on a New York evening, and how did the city feel different after dark?',
                    'What New York place or activity would you recommend to a friend for an evening out? Why that one?',
                    'If you were out after dark, what made you feel comfortable—or less comfortable?',
                    'Did you have an interaction with someone in New York that changed your impression of the city? What happened?'
                ]
            },
            {
                title: 'New York City Cops',
                artist: 'The Strokes',
                spotifyId: '7xuu4ByQkm8qhnwJQk994r',
                angle: 'After the final song, compare your experiences of people, evening plans, and feeling at ease in both cities.',
                discussionTitle: 'Safety, People & Evenings',
                questions: [
                    'In which city did you feel more comfortable as a visitor? What contributed to that feeling?',
                    'Did anyone offer to help you, make you laugh, or make you feel welcome? What happened?',
                    'Did you avoid a place or change a plan because you did not feel comfortable there? What did you do instead?',
                    'If you could go out for one more evening in either city, which would you choose and where would you go?'
                ]
            }
        ],
        contexts: [
            {
                title: 'Blind Top Five: Trip Experiences',
                kicker: 'Which kind of experience mattered most on this trip?',
                intro: 'Reveal one category at a time and place it in your Top Five. Then name a real moment that fits it. Once all five are placed, you may swap two spots.',
                prompt: 'Which experience gets your number-one spot, and what made it the best?',
                blindRanking: true,
                cards: [
                    { title: 'Best meal of the trip' },
                    { title: 'Best landmark of the trip' },
                    { title: 'Best experience overall' },
                    { title: 'Best surprise of the trip' },
                    { title: 'Best interaction with someone you met' }
                ],
                icon: 'fa-ranking-star'
            },
            {
                title: 'Stories Behind New York’s Sights',
                kicker: 'A quick fact can make a familiar landmark feel different.',
                intro: 'Open a card, read the short story, and connect it to your visit. If you did not go there, say whether you would add it to a return trip.',
                prompt: 'Which New York story would you tell someone at home first—and why?',
                revealCards: true,
                cards: [
                    { title: 'Why “The Big Apple”?', text: 'Racing writer John J. Fitz Gerald helped popularize “the Big Apple” in 1920s columns about New York racetracks. A 1970s tourism campaign brought the nickname back. Does it fit the city you experienced, or did New York feel like several different cities?' },
                    { title: 'The Statue of Liberty', text: 'France gave the statue to the U.S.; it was dedicated in 1886 as a symbol of liberty and friendship. Over time, it also became a powerful symbol for immigrants arriving by sea. If you saw it, what detail from the ferry or island stayed with you?' },
                    { title: 'Wall Street', text: 'Wall Street is named for a defensive wall that marked the edge of Dutch Manhattan. The NYSE traces its origins to 24 brokers who signed an agreement in 1792. Did the Financial District feel busy, historic, or both when you walked through it?' },
                    { title: 'Times Square', text: 'The area was called Longacre Square before it took the name of The New York Times, which moved its headquarters there in 1904. What pulled your attention most: the screens, the crowds, the performers, or something else?' },
                    { title: 'Central Park', text: 'Designers Frederick Law Olmsted and Calvert Vaux planned the park to feel like a piece of countryside inside a growing city. Did you find a spot where you could forget the traffic and buildings for a while?' },
                    { title: 'The Brooklyn Bridge', text: 'When it opened in 1883, the Brooklyn Bridge was the world’s longest suspension bridge—and Brooklyn and Manhattan were still separate cities. If you crossed it, what view or moment stayed with you?' }
                ],
                icon: 'fa-landmark'
            }
        ],
        practice: expressions.map((item) => ({ text: item.practice, answer: item.answer })),
        speaking: {
            title: 'Plan My Return Trip',
            icon: 'fa-map-location-dot',
            instruction: 'Imagine I am going on a similar trip and want advice from someone who has already been. Give me a realistic plan based on your experience.',
            prompts: [
                'Which New York experience would you leave time for, and what would you do there?',
                'What part of Toronto or what everyday stop would you recommend to me?',
                'What would you remove from a packed itinerary to make room for a slower day?',
                'What is one practical tip you wish you had known before the trip?'
            ],
            support: [
                'I would leave time for…',
                'What surprised me was…',
                'The journey took…',
                'One thing I would plan ahead is…'
            ]
        },
        homework: [
            'Make a Top Three of moments from the trip, not just places. Put them in order and explain what happened in your number one moment.',
            'Write a message to a friend planning a similar trip. Recommend one evening activity in New York and one in Toronto, and share a practical tip that helped you feel comfortable while you were out.',
            'Write about one small detail from the trip that a photo would not explain. Say where you were, what you noticed, and why it stayed with you.'
        ],
        closing: 'A trip is more than the places on the map; it is also the little details you remember being there.'
    };

    globalScope.CONVERSATION_SPECIAL_LESSONS = Object.freeze({
        ...(globalScope.CONVERSATION_SPECIAL_LESSONS || {}),
        9003: Object.freeze(lesson)
    });
}(window));
