/** The proofs can't catch these, because the promise doesn't cover them. */
export const MISSED = 'Bugs that proofs miss';

// What Rattle checks in all code, even if nobody asks for it.
const DIVIDES = 'Rattle makes you prove that you never divide by zero. You don’t have to ask for it.';
const INSIDE = 'Rattle makes you prove that every index is inside the list. You don’t have to ask for it.';
const SLICES = 'Rattle makes you prove that you never take a piece from outside a list. You don’t have to ask for it.';
const FITS = 'Rattle makes you prove that a number fits its new type. You don’t have to ask for it.';

/** The examples on the try it page: an id, a title, what the code promises and what the bug is. Their code is in tries/, and what Rattle did with it is in data/recordings.json. */
const GROUPS = {
  'Too big or too small': [
    ['withdraw', 'Bank withdrawal', 'Taking money out never makes the balance go up.', 'It doesn’t check that there’s enough money first.'],
    ['average', 'Average of two numbers', 'The result is the two numbers added together, then halved.', 'The sum can be too big for the 8 bits it’s kept in.'],
    ['cart', 'Shopping cart total', 'The total is the price times the quantity.', 'It multiplies in 16 bits, and the total can be too big for them.'],
    ['deposit', 'Bank deposit', 'Putting money in never makes the balance go down.', 'It doesn’t check that the new balance fits in 32 bits.'],
    ['points', 'Loyalty points', 'Earning points never leaves you with fewer.', 'It doesn’t stop at 255, the most that 8 bits can hold.'],
    ['views', 'Video views', 'The result is one more than before.', 'It adds 1 in 32 bits, and the count can be too big for them.'],
    ['timer', 'Countdown', 'The time left never goes up.', 'It doesn’t stop at 0.'],
    ['age', 'Someone’s age', 'The age is never higher than the year.', 'It doesn’t handle a birth year that’s still to come.'],
    ['stock', 'Items in stock', 'If it says that it sold the items, the stock went down by that many.', 'It doesn’t check that there are enough items.'],
    ['absolute', 'Removing a minus sign', 'The result is the same number, with or without its minus sign.', 'It removes the sign in 32 bits, and the lowest number doesn’t fit there without it.'],
    ['midpoint', 'Middle of a range', 'The middle is inside the range.', 'It adds both ends first, and the sum can be too big for 32 bits.'],
    ['uptime', 'Days in milliseconds', 'The result is the number of days times 86,400,000.', 'It multiplies in 32 bits, which run out after 49 days.'],
  ],
  Dividing: [
    ['share', 'Splitting a bill', DIVIDES, 'It doesn’t handle a bill with nobody to pay it.'],
    ['rating', 'Film rating', DIVIDES, 'It doesn’t handle a film with no votes.'],
    ['speed', 'Speed of a trip', DIVIDES, 'It doesn’t handle a trip that took no time.'],
    ['percent', 'Tasks done', DIVIDES, 'It doesn’t handle an empty list of tasks.'],
    ['pages', 'Number of pages', DIVIDES, 'It doesn’t handle a page size of 0.'],
    ['turn', 'Whose turn it is', 'Rattle makes you prove that you never divide by zero, and finding a remainder is dividing too.', 'It doesn’t handle a game with no players.'],
    ['minus_one', 'Dividing by −1', 'Rattle makes you prove that the answer fits. You don’t have to ask for it.', 'The lowest number divided by −1 is one too big for 32 bits.'],
  ],
  Lists: [
    ['last', 'Last item in a list', INSIDE, 'It reads one place past the end.'],
    ['first', 'First item in a list', INSIDE, 'It doesn’t handle an empty list.'],
    ['middle', 'Middle of a list', INSIDE, 'It doesn’t handle an empty list.'],
    ['weekday', 'Day of the week', INSIDE, 'It lets day 7 through, but the last day is 6.'],
    ['month', 'Days in a month', INSIDE, 'It forgets that lists count from 0, so every month is one place off.'],
    ['chess', 'Chessboard', INSIDE, 'It lets column 8 through. That’s the first square of the next row, or past the end of the board.'],
    ['pixel', 'Pixel of an image', INSIDE, 'It mixes up x and y, so some pixels are outside the image.'],
    ['swap_items', 'Swapping two items', INSIDE, 'It checks the first place, but not the second.'],
    ['top', 'Top scores', SLICES, 'It doesn’t handle asking for more scores than there are.'],
    ['header', 'Message header', SLICES, 'It doesn’t handle a message that’s shorter than its header.'],
    ['heartbeat', 'The Heartbleed bug', SLICES, 'It trusts the length that the sender gives, so it also sends back whatever comes after the message. This is a small version of the real bug from 2014.'],
    ['ring', 'Places in a ring', 'The next place is always inside the ring.', 'It goes back to the start one place too late.'],
    ['left', 'Item to the left', INSIDE, 'It doesn’t handle the first item, which has nothing to its left.'],
  ],
  'Converting numbers': [
    ['small_box', 'Number in 8 bits', FITS, 'It doesn’t handle numbers above 255.'],
    ['unsigned', 'Negative number of items', FITS, 'It doesn’t handle numbers below 0.'],
    ['rocket', 'Speed of a rocket', FITS, 'The speed can be too big for 16 bits. A bug like this destroyed an Ariane 5 rocket in 1996.'],
    ['brighten', 'Brighter color', 'The color never gets darker.', 'It doesn’t stop at 255, the brightest that a color can be.'],
    ['bit', 'Setting one bit', 'Rattle makes you prove that you never move a bit out of its number. You don’t have to ask for it.', 'It lets bit 32 through, but the last one is 31.'],
    ['minutes', 'Minutes since midnight', 'The result is the hours times 60, plus the minutes.', 'It counts in 8 bits, which only reach 4:15.'],
    ['fahrenheit', 'Celsius to Fahrenheit', 'Rattle makes you prove that every step of a sum fits. You don’t have to ask for it.', 'It multiplies by 9 in 8 bits, which works only up to 14 degrees.'],
    ['rgb', 'Mixing a color', 'The result has all of the red, green and blue.', 'It keeps only the last 16 bits, which loses the red.'],
    ['letter', 'Letter to number', 'Rattle makes you prove that a number like this never goes below 0. You don’t have to ask for it.', 'It doesn’t check that it was given a capital letter.'],
    ['digit', 'Digit to number', 'The result is always below 10.', 'It lets through everything that comes after 9, such as letters.'],
  ],
  'Wrong answers': [
    ['larger', 'Larger of two numbers', 'The result is at least as big as both numbers.', 'The two answers are the wrong way round.'],
    ['smaller', 'Smaller of two numbers', 'The result is no bigger than either number.', 'It compares them the wrong way round.'],
    ['largest_of_three', 'Largest of three', 'The result is at least as big as all three numbers.', 'It forgets the third number.'],
    ['clamp', 'Staying in a range', 'The result is always inside the range.', 'A number below the range becomes its highest one, and a number above it stays as it is.'],
    ['distance', 'How far apart', 'One number plus the distance makes the other.', 'It works only if the first number isn’t the smaller one.'],
    ['sale_price', 'Sale price', 'What you pay and the discount add up to the full price.', 'It returns the discount instead of the discounted price.'],
    ['even', 'Even or odd', 'It says yes for even numbers, and only for those.', 'It says yes for odd numbers.'],
    ['leap_year', 'Leap year', 'It follows the whole rule: every 4 years, but not every 100, unless it’s every 400.', 'It knows only about every 4 years, so it gets 1900 wrong.'],
    ['old_enough', '18 or over', 'It says yes from 18 up, and only then.', 'It says no to someone who is exactly 18.'],
    ['boxes', 'Boxes to order', 'There are enough boxes, and never a whole box to spare.', 'It orders one box too many when the items fit exactly.'],
    ['exchange', 'Swapping two values', 'Each one ends up with the other’s value.', 'It writes over the first value before keeping it.'],
    ['in_order', 'Two numbers in order', 'The numbers come back in order, and still add up to the same.', 'It can return the smaller number twice.'],
    ['leftovers', 'What’s left of a bill', 'Everyone’s part plus what’s left makes the whole bill.', 'It always says that nothing is left.'],
    ['inside', 'Point in a box', 'It says yes for points in the box, and only for those.', 'It checks three sides of the box, but not the fourth.'],
    ['traffic_light', 'Traffic light', 'Yellow comes after green, red after yellow, and green after red.', 'It goes from red to yellow.'],
    ['refund', 'Refund', 'You never get back more than you paid.', 'It pays back whatever is asked for.'],
    ['rock_paper_scissors', 'Rock, paper, scissors', 'The two players never both win.', 'The second player wins every time that the choices differ.'],
  ],
  'Things with rules': [
    ['percentage', 'Percentage', 'A percentage is never above 100.', 'It leaves room for 200 instead of 100.'],
    ['even_number', 'Even number', 'The number is always even.', 'It adds 1 instead of 2.'],
    ['overdraft', 'Overdraft limit', 'The balance never goes below −100.', 'It charges the fee without checking the limit.'],
    ['fuel_tank', 'Fuel tank', 'The tank never has more than 50 liters in it.', 'It forgets what’s in the tank already.'],
    ['elevator', 'Elevator', 'It never goes above floor 9.', 'It still goes up from floor 9.'],
    ['garage', 'Parking garage', 'There are never more cars than spaces.', 'It says no only when there are too many cars already.'],
    ['tickets', 'Concert tickets', 'It never sells more than 100 seats.', 'It thinks that there’s one more seat than there is.'],
    ['date_range', 'Hotel stay', 'The first day is never after the last.', 'It doesn’t compare the new first day with the last day.'],
    ['thermostat', 'Thermostat', 'Heating and cooling are never both on.', 'It starts cooling, but leaves the heating on.'],
    ['door', 'Locked door', 'A door is never both open and locked.', 'It opens the door without checking the lock.'],
    ['transfer', 'Bank transfer', 'The two accounts still add up to the same.', 'It forgets to take the money out of the first account.'],
    ['order_status', 'Shipping an order', 'An order is never shipped before it’s paid for.', 'It doesn’t check that the order is paid for.'],
    ['fixed_stack', 'Stack with 4 places', 'The stack never has more than 4 items.', 'It still adds an item when all 4 places are taken.'],
  ],
  Loops: [
    ['add_up', 'Adding up to a number', 'The total is what the formula n × (n + 1) ÷ 2 gives.', 'It stops one number too early.'],
    ['by_twos', 'Counting by twos', 'The loop always ends.', 'With an odd number, it jumps over 0 and keeps going.'],
    ['find', 'Finding an item', 'If it gives a place, the number is really there.', 'It gives the place after the right one.'],
    ['contains', 'Is it in the list?', 'It says yes for numbers in the list, and only for those.', 'It also says yes if it sees a larger number.'],
    ['largest_in_list', 'Largest in a list', 'The result is the largest number in the list.', 'It skips the last number.'],
    ['binary_search', 'Binary search', 'If it gives a place, the number is really there. The search always ends.', 'It can look at the same place forever.'],
    ['power', 'Power', 'If it gives an answer, it’s the right power.', 'It multiplies one time too many.'],
    ['factorial', 'Factorial', 'If it gives an answer, it’s the right factorial.', 'It starts from 0, so every answer is 0.'],
    ['common_divisor', 'Greatest common divisor', 'The loop always ends.', 'It swaps the two numbers without finding the remainder, so they never get smaller.'],
    ['fill', 'Filling a list', 'Every item ends up with the new value.', 'It misses the last item.'],
    ['copy', 'Copying a list', INSIDE, 'It copies one item too many.'],
    ['sorted', 'Is it sorted?', 'It says yes for lists that go from low to high, and only for those.', 'It doesn’t look at the last number.'],
    ['count_matches', 'Counting matches', 'It never counts more items than the list has.', 'It counts every match twice.'],
    ['fibonacci', 'Fibonacci numbers', 'If it gives an answer, it’s the right Fibonacci number.', 'It starts with the wrong number, so it’s always one ahead.'],
  ],
  Crashes: [
    ['missing_name', 'Missing name', 'It never panics.', 'It panics when there’s no name.'],
    ['port', 'Port number', 'It never panics.', 'It panics when the setting isn’t a port number.'],
    ['shorten', 'Shortening text', 'Rattle makes you prove that you never cut a letter in half. You don’t have to ask for it.', 'It checks how long the text is, but not where its letters begin.'],
    ['measurements', 'Average measurement', 'Rattle makes you prove that dividing decimals gives a number. You don’t have to ask for it.', 'With no measurements, it divides 0 by 0, which isn’t a number.'],
    ['calls_itself', 'Function that calls itself', 'The result is the number it was given. The calls always end.', 'It calls itself with the same number each time, so it never ends.'],
    ['vending_machine', 'Vending machine', 'It never panics.', 'It panics when it doesn’t know a button.'],
  ],
  [MISSED]: [
    ['discount', 'No promise', 'This function doesn’t promise anything about its answer.', 'It returns the discount instead of the discounted price.'],
    ['weak_promise', 'Weak promise', 'The result is never more than the price.', 'It returns the discount instead of the discounted price. That’s never more than the price either.'],
    ['wrong_promise', 'Wrong promise', 'It says yes for the ages that the promise lists, and only for those.', 'It says no to someone who is exactly 18. The promise has the same mistake, so the two agree.'],
    ['wrong_items', 'Forgotten promise', 'The numbers come back in order. It doesn’t promise that they’re the same numbers.', 'It can return the smaller number twice.'],
    ['units', 'Feet and meters', 'It says yes from 300 meters down, and only then.', 'The height is in feet, and the promise can’t know that.'],
    ['wrapping', 'Wrapping around', 'This function doesn’t promise anything about the balance.', 'It asks for a subtraction that starts again from the top when it goes below 0.'],
    ['wrong_message', 'Wrong message', 'The check says yes if there’s enough money, and only then.', 'The check is right, but the program then prints the wrong message.'],
    ['unused_check', 'Unused check', 'The check says yes if there’s enough money, and only then.', 'The check is right, but the program never uses it.'],
  ],
};

export const EXAMPLES = Object.entries(GROUPS).flatMap(([group, examples]) => examples.map(([id, title, promise, bug]) => ({ id, group, title, promise, bug })));

/**
 * Joins the examples with their recordings, and leaves out any example whose recording isn't complete.
 * While developing, `drafts` has the code of every example, so that the page can be seen before anything is recorded.
 */
export function publicTries({ rattle, recordedAt, examples } = {}, drafts = {}) {
  const complete = (it) => ['correct', 'buggy'].every((version) => it?.[version]?.on && it[version].off);
  const found = EXAMPLES.map((it) => {
    const { extras, ...versions } = (complete(examples?.[it.id]) ? examples : drafts)[it.id] ?? {};
    return { ...it, versions, extras };
  });
  return { rattle, recordedAt, examples: found.filter((it) => it.versions.correct) };
}

/** Says what a recording shows. It goes only by what was recorded, never by what we expect. */
export function outcomeOf(version, proofs, recording) {
  if (!recording) return { tone: 'waiting', label: 'Not recorded yet', why: 'Rattle hasn’t run this version yet. Only the local preview shows this page until it has.' };
  const { built } = recording;
  const buggy = version !== 'correct';
  if (proofs === 'on') {
    if (built) return { tone: 'passed', label: 'Proved and built', why: buggy ? 'The proofs passed, but the bug is still there. A proof only covers what the code promises.' : 'Rattle proved every promise, then built the program.' };
    return { tone: 'failed', label: 'Stopped by the proofs', why: 'Rattle couldn’t prove that this code is right, so it didn’t build a program.' };
  }
  if (built) return { tone: 'off', label: 'Built without proofs', why: buggy ? 'With proofs off, Rattle built it anyway, bug included.' : 'It built, but nothing was proved. The version with a bug builds the same way.' };
  return { tone: 'failed', label: 'Didn’t build', why: 'This breaks a rule of the language, so Rattle doesn’t build it, even with proofs off.' };
}

// What some kinds of goal mean. Rattle writes these with names of its own, which nobody would recognize.
const MEANINGS = [
  [/^NotNan /, 'The result is a number.'],
  [/panics_only_if/, 'It never panics here.'],
  [/MayLock/, 'It never waits for a lock that it holds already.'],
  [/^⟦F-Fn\.pre/, 'The closure accepts this value.'],
  [/^\(\S+-total_if.* < /, 'Each call brings it closer to its end.'],
  [/^\(\S+-measure.* < /, 'Each turn brings the loop closer to its end.'],
  [/^\S+\.loop-\S+ \{/, (name) => `What the proof says about the loop ${name.endsWith('-init') ? 'is true when it starts' : 'stays true after each turn'}.`],
  [/^⟦fits self slice⟧/, (_, source) => (source.includes('&str') ? 'The piece is inside the text, and doesn’t cut a letter in half.' : 'The piece is inside the list.')],
];

/** Writes a goal the way that the code would, without the names that Rattle adds. */
function shorten(goal, source) {
  const rule = /^(\w+)-invariant-as-written/.exec(goal);
  if (rule) return new RegExp(`struct ${rule[1]} \\{[^}]*ghost \\w+: \\{ (.+) \\},`).exec(source)[1];
  const promise = /^⟦(.+)⟧ where /.exec(goal);
  if (promise) return promise[1];
  return goal
    .replace(/^\(on_one op_neg \(int_sort (\w+)\) (\S+)\)\.Defined$/, '-$2 fits in $1')
    .replace(/^(?:InRange|FitsUnsigned) \(int_sort (\w+)\) (.+)$/, (_, type, value) => `${value.replace(/^\((.+)\)$/, '$1')} fits in ${type}`)
    .replace(/\(pos (\d+)\)/g, '$1').replace(/([-+*/])ℤ/g, '$1').replace(/\b(?:args|loop-\w+)\./g, '').replace(/\.result\b/g, '');
}

/** Lists what Rattle couldn't prove, each with the line that needs it, as code or in words. */
export function goalsOf({ messages }, source) {
  return [...messages.matchAll(/^ *goal (\S+), line (\d+) : (.+)$/gm)].map(([, name, line, goal]) => {
    const words = MEANINGS.find(([pattern]) => pattern.test(goal))?.[1];
    return words ? { line, words: typeof words === 'string' ? words : words(name, source) } : { line, code: shorten(goal, source) };
  });
}

const SIGNALS = { SIGFPE: 'a math error', SIGSEGV: 'a memory error', SIGBUS: 'a memory error', SIGILL: 'a panic', SIGTRAP: 'a stack overflow', SIGABRT: 'an abort' };

/** Says how a program ended, or returns null if it ended normally. */
export function endingOf({ ending }) {
  if (ending === '0') return null;
  if (ending === 'timeout') return 'We stopped it after 10 seconds.';
  return SIGNALS[ending] ? `It crashed with ${SIGNALS[ending]} (${ending}).` : `It ended with an error (${ending}).`;
}
