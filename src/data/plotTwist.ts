export interface StoryScene {
  id: string;
  text: string;
}

export interface StoryMission {
  id: string;
  text: string;
}

export interface StoryTwist {
  id: string;
  text: string;
}

export const PLOT_SCENES: StoryScene[] = [
  { id: 'sc-01', text: 'The last train home pulls into a station that isn’t on the map.' },
  { id: 'sc-02', text: 'You open the fridge and find a letter addressed to you… from next Tuesday.' },
  { id: 'sc-03', text: 'A job interview on Mars. The interviewer has three heads and one question.' },
  { id: 'sc-04', text: 'The elevator opens on a floor that was bricked up fifty years ago.' },
  { id: 'sc-05', text: 'You’re dog-sitting for a neighbour. At midnight, the dog starts making phone calls.' },
  { id: 'sc-06', text: 'The power goes out during a dinner party. When the lights come back, the soup is gone — and so is the host.' },
  { id: 'sc-07', text: 'A lighthouse keeper finds a message in a bottle, written in her own handwriting.' },
  { id: 'sc-08', text: 'You wake up to find a penguin in your bathtub. It has a briefcase and a plan.' },
  { id: 'sc-09', text: 'Grandma’s old radio only plays tomorrow’s news.' },
  { id: 'sc-10', text: 'A detective is called to investigate a crime that hasn’t happened yet. The main suspect is the detective.' },
  { id: 'sc-11', text: 'You win an award for something you definitely didn’t do. The ceremony starts in ten minutes.' },
  { id: 'sc-12', text: 'A mysterious shop sells only one thing: the exact object you lost ten years ago.' },
  { id: 'sc-13', text: 'You and your best friend swap accents for a day. Nobody notices except the family cat.' },
  { id: 'sc-14', text: 'A tiny astronaut crash-lands in the garden shed and demands to speak to “whoever is in charge of Tuesday”.' },
  { id: 'sc-15', text: 'The new neighbour seems perfectly normal. Too normal. Even the flamingos on the lawn are suspicious.' },
  { id: 'sc-16', text: 'You’re housesitting a castle. The furniture rearranges itself every time you blink.' },
  { id: 'sc-17', text: 'A wrong-number text starts a friendship, a business, and a small international incident.' },
  { id: 'sc-18', text: 'At the school reunion, everyone has the same face. Including you.' },
  { id: 'sc-19', text: 'A vending machine at the office starts giving advice instead of snacks.' },
  { id: 'sc-20', text: 'The museum guard notices the paintings have swapped places — and the figures inside are pointing at the exit.' },
];

export const PLOT_MISSIONS: StoryMission[] = [
  { id: 'pm-01', text: 'Include a ridiculous excuse.' },
  { id: 'pm-02', text: 'Mention someone’s mother calling.' },
  { id: 'pm-03', text: 'Have a character count to three.' },
  { id: 'pm-04', text: 'Include a suspiciously specific smell.' },
  { id: 'pm-05', text: 'Mention a hat that doesn’t belong to anyone.' },
  { id: 'pm-06', text: 'Have someone say “allegedly”.' },
  { id: 'pm-07', text: 'Include a hidden sandwich.' },
  { id: 'pm-08', text: 'Have the lights go out.' },
  { id: 'pm-09', text: 'Mention a pet that judges everyone.' },
  { id: 'pm-10', text: 'Include a secret handshake.' },
  { id: 'pm-11', text: 'Use the phrase “trust me”.' },
  { id: 'pm-12', text: 'Have someone burst into song.' },
  { id: 'pm-13', text: 'Mention something ancient in the freezer.' },
  { id: 'pm-14', text: 'Make a character wear two hats.' },
  { id: 'pm-15', text: 'Include a broken clock.' },
  { id: 'pm-16', text: 'Have it start raining indoors.' },
  { id: 'pm-17', text: 'Mention a very expensive vase.' },
  { id: 'pm-18', text: 'Have someone whisper a phone number.' },
  { id: 'pm-19', text: 'Include a country that doesn’t exist.' },
  { id: 'pm-20', text: 'Make someone’s phone ring at the worst possible time.' },
  { id: 'pm-21', text: 'Mention a pineapple.' },
  { id: 'pm-22', text: 'Have a character reveal a useless superpower.' },
  { id: 'pm-23', text: 'Include someone’s ex.' },
  { id: 'pm-24', text: 'Have a character trip over nothing.' },
  { id: 'pm-25', text: 'Mention a suspiciously large tip.' },
  { id: 'pm-26', text: 'Include a dance move.' },
  { id: 'pm-27', text: 'Have someone receive a package.' },
  { id: 'pm-28', text: 'Make a character have a conversation with an animal.' },
  { id: 'pm-29', text: 'Mention a pair of mismatched socks.' },
  { id: 'pm-30', text: 'Have someone say “That’s not my name.”' },
  { id: 'pm-31', text: 'Include a dramatic entrance.' },
  { id: 'pm-32', text: 'Mention a map with a piece missing.' },
  { id: 'pm-33', text: 'Have someone taste something and say “needs salt”.' },
  { id: 'pm-34', text: 'Include an outrageous lie about someone’s job.' },
  { id: 'pm-35', text: 'Mention a door that shouldn’t be there.' },
  { id: 'pm-36', text: 'Have a character forget a very famous name.' },
  { id: 'pm-37', text: 'Include a stuffed animal.' },
  { id: 'pm-38', text: 'Mention something that is years past its expiry date.' },
  { id: 'pm-39', text: 'Have someone ask for a selfie.' },
  { id: 'pm-40', text: 'Include an incredibly bad disguise.' },
  { id: 'pm-41', text: 'Mention a bus that is running late.' },
  { id: 'pm-42', text: 'Have a character make a bet.' },
  { id: 'pm-43', text: 'Use the phrase “in my defence”.' },
  { id: 'pm-44', text: 'Include a birthday candle.' },
];

export const PLOT_TWISTS: StoryTwist[] = [
  { id: 'pt-01', text: 'Suddenly, the lights go out.' },
  { id: 'pt-02', text: 'A stranger knocks three times.' },
  { id: 'pt-03', text: 'Someone’s phone starts playing music at full volume.' },
  { id: 'pt-04', text: 'It begins to snow — indoors.' },
  { id: 'pt-05', text: 'A mysterious package arrives.' },
  { id: 'pt-06', text: 'Someone sneezes and their disguise falls off.' },
  { id: 'pt-07', text: 'The floor begins to rumble.' },
  { id: 'pt-08', text: 'A familiar song starts playing from nowhere.' },
  { id: 'pt-09', text: 'A door slams somewhere nearby.' },
  { id: 'pt-10', text: 'The smell of burning toast fills the room.' },
  { id: 'pt-11', text: 'A pigeon lands on someone’s shoulder.' },
  { id: 'pt-12', text: 'All the clocks start running backwards.' },
  { id: 'pt-13', text: 'A cat walks in wearing a tiny uniform.' },
  { id: 'pt-14', text: 'The ceiling begins to drip.' },
  { id: 'pt-15', text: 'A second moon appears.' },
  { id: 'pt-16', text: 'Someone finds a button labelled “DO NOT PRESS”.' },
  { id: 'pt-17', text: 'A voice announces that five minutes remain.' },
  { id: 'pt-18', text: 'Every chair in the room is suddenly occupied.' },
];
