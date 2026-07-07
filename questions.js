// Pre-configured questions for the '0' Points Quiz
// Categories: Tech, Sports, Rajagiri, Entertainment
// Difficulty levels: 20, 40, 60, 80 points
// Preloaded with MCQ options for cheat prevention

const DEFAULT_QUESTIONS = [
  // TECH
  {
    id: "tech_20",
    category: "Tech",
    points: 20,
    question: "What does HTTP stand for?",
    options: [
      "Hypertext Transfer Protocol",
      "Hypertext Transmission Protocol",
      "High Transfer Text Process",
      "Hyper Text Transfer Path"
    ],
    answer: "Hypertext Transfer Protocol",
    hint: "It is the foundation of data communication for the World Wide Web."
  },
  {
    id: "tech_40",
    category: "Tech",
    points: 40,
    question: "Who is widely recognized as the father of modern computer science and artificial intelligence?",
    options: [
      "Alan Turing",
      "Charles Babbage",
      "Ada Lovelace",
      "John von Neumann"
    ],
    answer: "Alan Turing",
    hint: "He cracked the Enigma code during WWII and proposed the famous 'Turing Test'."
  },
  {
    id: "tech_60",
    category: "Tech",
    points: 60,
    question: "Which programming language was developed by James Gosling at Sun Microsystems in 1995?",
    options: [
      "Java",
      "C++",
      "Python",
      "JavaScript"
    ],
    answer: "Java",
    hint: "It is famous for its 'Write Once, Run Anywhere' (WORA) philosophy."
  },
  {
    id: "tech_80",
    category: "Tech",
    points: 80,
    question: "What was the name of the first electronic, general-purpose computer, completed in 1945 at the University of Pennsylvania?",
    options: [
      "ENIAC",
      "UNIVAC",
      "EDVAC",
      "Colossus"
    ],
    answer: "ENIAC",
    hint: "It was massive, taking up a whole room, and used vacuum tubes."
  },

  // SPORTS
  {
    id: "sports_20",
    category: "Sports",
    points: 20,
    question: "How many players are on the field for one team during a standard soccer (football) match?",
    options: [
      "11",
      "9",
      "10",
      "12"
    ],
    answer: "11",
    hint: "This includes the goalkeeper."
  },
  {
    id: "sports_40",
    category: "Sports",
    points: 40,
    question: "Which nation won the FIFA Men's World Cup in Qatar in 2022?",
    options: [
      "Argentina",
      "France",
      "Croatia",
      "Brazil"
    ],
    answer: "Argentina",
    hint: "The team was captained by Lionel Messi."
  },
  {
    id: "sports_60",
    category: "Sports",
    points: 60,
    question: "In which sport would you compete for the 'Davis Cup'?",
    options: [
      "Tennis",
      "Golf",
      "Cricket",
      "Badminton"
    ],
    answer: "Tennis",
    hint: "It is an international team event in this racket sport."
  },
  {
    id: "sports_80",
    category: "Sports",
    points: 80,
    question: "Who holds the record for the most Olympic gold medals won by a single athlete in history?",
    options: [
      "Michael Phelps",
      "Usain Bolt",
      "Carl Lewis",
      "Larisa Latynina"
    ],
    answer: "Michael Phelps",
    hint: "He is an American swimmer with a total of 23 gold medals."
  },

  // RAJAGIRI
  {
    id: "rajagiri_20",
    category: "Rajagiri",
    points: 20,
    question: "In which city in Kerala is the main campus of Rajagiri College of Social Sciences located?",
    options: [
      "Kalamassery (Kochi)",
      "Trivandrum",
      "Kozhikode",
      "Thrissur"
    ],
    answer: "Kalamassery (Kochi)",
    hint: "It is close to the industrial hub of Ernakulam."
  },
  {
    id: "rajagiri_40",
    category: "Rajagiri",
    points: 40,
    question: "What is the official motto of Rajagiri institutions?",
    options: [
      "Relentlessly Towards Excellence",
      "To Learn and To Serve",
      "Knowledge is Power",
      "Truth and Service"
    ],
    answer: "Relentlessly Towards Excellence",
    hint: "It inspires student growth in learning, life, and service."
  },
  {
    id: "rajagiri_60",
    category: "Rajagiri",
    points: 60,
    question: "What is the name of the highly popular national-level management fest hosted annually by Rajagiri College?",
    options: [
      "Inflore",
      "Sambhram",
      "Transcend",
      "RBL"
    ],
    answer: "Inflore",
    hint: "It is one of South India's largest and most vibrant management fests."
  },
  {
    id: "rajagiri_80",
    category: "Rajagiri",
    points: 80,
    question: "In which year was Rajagiri College of Social Sciences established?",
    options: [
      "1955",
      "1965",
      "1975",
      "1980"
    ],
    answer: "1955",
    hint: "It started as a department of social work and grew into an autonomous institution."
  },

  // ENTERTAINMENT
  {
    id: "ent_20",
    category: "Entertainment",
    points: 20,
    question: "Which actor played the role of Tony Stark (Iron Man) in the Marvel Cinematic Universe?",
    options: [
      "Robert Downey Jr.",
      "Chris Evans",
      "Mark Ruffalo",
      "Chris Hemsworth"
    ],
    answer: "Robert Downey Jr.",
    hint: "He kickstarted the MCU in 2008 and said the famous line 'I am Iron Man'."
  },
  {
    id: "ent_40",
    category: "Entertainment",
    points: 40,
    question: "Which movie won the Best Picture award at the 96th Academy Awards (Oscars) in 2024?",
    options: [
      "Oppenheimer",
      "Barbie",
      "Poor Things",
      "The Holdovers"
    ],
    answer: "Oppenheimer",
    hint: "Directed by Christopher Nolan, it chronicles the creation of the atomic bomb."
  },
  {
    id: "ent_60",
    category: "Entertainment",
    points: 60,
    question: "What is the name of the fictional kingdom that Princess Elsa and Princess Anna rule in Disney's 'Frozen'?",
    options: [
      "Arendelle",
      "Corona",
      "Atlantica",
      "DunBroch"
    ],
    answer: "Arendelle",
    hint: "It sounds Nordic and is situated next to a beautiful fjord."
  },
  {
    id: "ent_80",
    category: "Entertainment",
    points: 80,
    question: "Which music album released in 1982 remains the best-selling album of all time globally?",
    options: [
      "Thriller (by Michael Jackson)",
      "Back in Black (by AC/DC)",
      "The Dark Side of the Moon (by Pink Floyd)",
      "Rumours (by Fleetwood Mac)"
    ],
    answer: "Thriller (by Michael Jackson)",
    hint: "It features hit singles like 'Beat It', 'Billie Jean', and the title track."
  }
];

// Helper to get questions grouped by category and point values
function getQuestion(category, points) {
  return DEFAULT_QUESTIONS.find(q => q.category === category && q.points === points);
}
