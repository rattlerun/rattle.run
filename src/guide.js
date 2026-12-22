// Rattle refuses these mistakes even with proofs off, so there's nothing to switch.
const REFUSED = { alwaysProved: true };

/**
 * The guide's categories and examples, from easy to hard. Each example has a folder in lessons/ with its code and its text.
 * An example is its folder, its title, what it's about, and what is different on its page:
 * - `versions` names its versions, if they aren't a bug and its fix.
 * - `alwaysProved` leaves out the proofs switch.
 * - `more` lists examples of the try it page that are like it.
 * A page's address is made of its category and its folder's name, so changing one breaks the links that people have shared.
 * An example can move to another category, because its old links lead to the new one.
 */
const GUIDE = [
  ['basics', 'Basics', [
    ['hello_world', 'Hello world', 'Print a line of text.'],
    ['variables', 'Variables', 'Give a value a name, and change it.'],
    ['numbers', 'Numbers', 'Whole numbers, negative ones and decimals.'],
    ['functions', 'Functions', 'Take some values and give one back.'],
    ['if_and_else', 'If and else', 'Choose what to do next.'],
    ['loops', 'Loops', 'Do something again and again.'],
    ['text', 'Text', 'Build text, and count its letters.'],
    ['lists', 'Lists', 'Keep several values together, in order.'],
  ]],
  ['owning-and-borrowing', 'Owning and borrowing', [
    ['moving_values', 'Moving values', 'Every value has one owner.', REFUSED],
    ['borrowing', 'Borrowing', 'Lend a value for reading or changing.', REFUSED],
    ['slices', 'Slices', 'Borrow part of a list.'],
    ['using_values_up', 'Using values up', 'Some values can’t just be forgotten.', REFUSED],
  ]],
  ['your-own-types', 'Your own types', [
    ['structs', 'Structs', 'Group values that belong together.'],
    ['methods', 'Methods', 'Give a type its own functions.'],
    ['enums', 'Enums', 'A value that is one of several cases.'],
    ['option', 'Option', 'A value that may be missing.'],
    ['errors', 'Errors', 'A function that can fail, and says why.'],
  ]],
  ['built-in-checks', 'Built-in checks', [
    ['overflow', 'Overflow', 'Prove that a sum fits in its type.', { more: ['average', 'cart', 'uptime'] }],
    ['dividing', 'Dividing', 'Prove that you never divide by 0.', { more: ['share', 'rating', 'turn'] }],
    ['indexing', 'Indexing', 'Prove that a place is inside the list.', { more: ['last', 'weekday', 'heartbeat'] }],
    ['converting_numbers', 'Converting numbers', 'Prove that a number fits a smaller type.', { more: ['small_box', 'rocket', 'minutes'] }],
    ['slicing_text', 'Slicing text', 'Never cut a letter in half.', { more: ['shorten'] }],
    ['not_a_number', 'Not a number', 'Keep decimals from turning into NaN.', { more: ['measurements'] }],
    ['checking_as_you_run', 'Checking as you run', 'What to do when you can’t prove that something fits.'],
  ]],
  ['promises', 'Promises', [
    ['your_first_promise', 'Your first promise', 'Say what a function gives back, and have Rattle prove it.', { more: ['larger', 'leap_year', 'boxes'] }],
    ['before_and_after', 'Before and after', 'Promise how a function changes something.', { more: ['exchange', 'deposit', 'transfer'] }],
    ['requirements', 'Requirements', 'Say what a function needs before you can call it.'],
    ['your_own_definitions', 'Your own definitions', 'Write a word of your own that promises can use.', { more: ['sorted', 'factorial'] }],
    ['never_panics', 'Never panics', 'Promise that a function never stops the program.', { more: ['missing_name', 'port', 'vending_machine'] }],
    ['always_finishes', 'Always finishes', 'Promise that a function always comes to an end.', { more: ['by_twos', 'common_divisor'] }],
  ]],
  ['rules-for-types', 'Rules for types', [
    ['type_rules', 'Type rules', 'Give a type a rule that all of its values follow.', { more: ['even_number', 'elevator', 'fuel_tank'] }],
    ['keeping_a_rule', 'Keeping a rule', 'Change a value without breaking its type’s rule.', { more: ['date_range', 'door', 'thermostat'] }],
    ['simpler_views', 'Simpler views', 'Let promises see a type as a single number.'],
  ]],
  ['proving-loops', 'Proving loops', [
    ['loop_invariants', 'Loop invariants', 'Tell Rattle what stays true on every turn.', { more: ['add_up', 'power', 'fibonacci'] }],
    ['for_loops', 'For loops', 'Prove something about a whole list.', { more: ['count_matches', 'largest_in_list'] }],
    ['loops_that_end', 'Loops that end', 'Prove that a loop doesn’t go on forever.', { more: ['by_twos', 'binary_search'] }],
    ['recursion', 'Recursion', 'Prove that a function that calls itself comes to an end.', { more: ['calls_itself'] }],
  ]],
  ['writing-proofs', 'Writing proofs', [
    ['reading_a_goal', 'Reading a goal', 'Understand what Rattle asks you to prove.'],
    ['proving_a_step', 'Proving a step', 'Help Rattle with a step in between.', { alwaysProved: true, versions: { buggy: 'Without the step', correct: 'With the step' } }],
    ['giving_hints', 'Giving hints', 'Tell Rattle which facts to use.', { alwaysProved: true, versions: { buggy: 'Without the hint', correct: 'With the hint' }, more: ['fill'] }],
    ['induction', 'Induction', 'Prove something about lists of any length.', { alwaysProved: true, versions: { buggy: 'Without the proof', correct: 'With the proof' } }],
  ]],
  ['flexible-code', 'Flexible code', [
    ['generics', 'Generics', 'Write one function for many types.'],
    ['traits', 'Traits', 'Say what different types can all do.'],
    ['promises_on_traits', 'Promises on traits', 'Make a promise that every type has to keep.'],
    ['closures', 'Closures', 'Write small functions, and pass them around.'],
    ['promises_on_closures', 'Promises on closures', 'Say what a function that you’re given has to accept.'],
    ['iterators', 'Iterators', 'Pick and change items without writing a loop.'],
  ]],
  ['threads', 'Threads', [
    ['starting_threads', 'Starting threads', 'Do two things at the same time.'],
    ['sharing_data', 'Sharing data', 'Lend one list to several threads.'],
    ['locks', 'Locks', 'Let several threads change the same thing.'],
    ['channels', 'Channels', 'Send values from one thread to another.'],
    ['avoiding_deadlocks', 'Avoiding deadlocks', 'Prove that threads never wait for each other forever.'],
  ]],
  ['everyday-programs', 'Everyday programs', [
    ['maps', 'Maps', 'Look values up by name.'],
    ['files', 'Files', 'Write a file and read it back.'],
    ['tests', 'Tests', 'Try out examples, alongside your proofs.'],
    ['starting_from_rust', 'Starting from Rust', 'Bring in Rust code without writing any proofs.'],
  ]],
  ['what-proofs-miss', 'What proofs miss', [
    ['weak_promises', 'Weak promises', 'See how a bug can keep its promise, and how to stop it.', { versions: { buggy: 'Weak promise', stronger: 'Stronger promise', correct: 'Bug fixed' }, more: ['weak_promise', 'wrong_promise', 'units'] }],
    ['skipped_proofs', 'Skipped proofs', 'See what you lose when you turn the proofs off.'],
    ['running_out_of_stack', 'Running out of stack', 'See how a proved program can still crash.'],
  ]],
];

/** Each category and example, with the path of its page. A category's page shows its first example. */
export const CATEGORIES = GUIDE.map(([slug, title, lessons]) => {
  const path = `/learn/${slug}`;
  return {
    slug, title, path,
    lessons: lessons.map(([id, name, about, options]) => {
      const last = id.replaceAll('_', '-');
      return { id, title: name, about, slug: last, category: slug, path: `${path}/${last}`, ...options };
    }),
  };
});

export const LESSONS = CATEGORIES.flatMap((it) => it.lessons);
