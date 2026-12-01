/** Off-the-clock list, in the order the badges appear. */
export const hobbies = [
  "Writing",
  "Journaling",
  "Singing",
  "Drawing",
  "Cooking",
  "Gym",
  "Reading",
  "Poetry",
  "Nature",
  "Bike riding",
] as const;

export type Hobby = (typeof hobbies)[number];
