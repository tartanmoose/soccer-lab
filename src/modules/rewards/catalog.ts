export type RewardId =
  | 'first_session'
  | 'sessions_5'
  | 'sessions_10'
  | 'sessions_25'
  | 'sprints_25'
  | 'sprints_100'
  | 'warmup_habit'
  | 'live_clock'
  | 'custom_builder'
  | 'twenty_metre_lab'
  | 'pb_climber'
  | 'strong_gear'
  | 'standout'
  | 'week_double'
  | 'comeback'
  | 'month_maker'
  | 'first_juggle'
  | 'juggle_500'
  | 'juggle_2000'
  | 'juggle_week'
  | 'first_cod'
  | 'first_yoyo';

export type RewardDef = {
  id: RewardId;
  title: string;
  blurb: string;
  category: 'start' | 'volume' | 'quality' | 'speed' | 'habit';
};

export const REWARD_CATALOG: RewardDef[] = [
  {
    id: 'first_session',
    title: 'First Strike',
    blurb: 'Complete your first sprint session.',
    category: 'start',
  },
  {
    id: 'sessions_5',
    title: 'Five In',
    blurb: 'Finish 5 training sessions.',
    category: 'volume',
  },
  {
    id: 'sessions_10',
    title: 'Double Figures',
    blurb: 'Finish 10 training sessions.',
    category: 'volume',
  },
  {
    id: 'sessions_25',
    title: 'Campaign',
    blurb: 'Finish 25 training sessions.',
    category: 'volume',
  },
  {
    id: 'sprints_25',
    title: 'Twenty-Five Reps',
    blurb: 'Log 25 quality sprints.',
    category: 'volume',
  },
  {
    id: 'sprints_100',
    title: 'Century',
    blurb: 'Log 100 quality sprints.',
    category: 'volume',
  },
  {
    id: 'warmup_habit',
    title: 'Prepared',
    blurb: 'Complete warm-up on 5 sessions.',
    category: 'habit',
  },
  {
    id: 'live_clock',
    title: 'On The Clock',
    blurb: 'Finish a live timer session.',
    category: 'start',
  },
  {
    id: 'custom_builder',
    title: 'Own Session',
    blurb: 'Log a custom (non-prescribed) session.',
    category: 'quality',
  },
  {
    id: 'twenty_metre_lab',
    title: '20m Lab',
    blurb: 'Record 20 timed sprints at 20 metres.',
    category: 'quality',
  },
  {
    id: 'pb_climber',
    title: 'Faster Than Before',
    blurb: 'Beat your first recorded average at any distance.',
    category: 'speed',
  },
  {
    id: 'strong_gear',
    title: 'Strong Gear',
    blurb: 'Hit a Strong age-group speed band.',
    category: 'speed',
  },
  {
    id: 'standout',
    title: 'Standout',
    blurb: 'Hit a Standout age-group speed band.',
    category: 'speed',
  },
  {
    id: 'week_double',
    title: 'Two This Week',
    blurb: 'Complete 2 sessions in any 7-day stretch.',
    category: 'habit',
  },
  {
    id: 'comeback',
    title: 'Back On It',
    blurb: 'Train again after 14+ days away.',
    category: 'habit',
  },
  {
    id: 'month_maker',
    title: 'Month Maker',
    blurb: 'Train in 4 different calendar weeks.',
    category: 'habit',
  },
  {
    id: 'first_juggle',
    title: 'Keepy-uppy',
    blurb: 'Log your first juggling session.',
    category: 'start',
  },
  {
    id: 'juggle_500',
    title: '500 Touches',
    blurb: 'Juggle 500 balls in total.',
    category: 'volume',
  },
  {
    id: 'juggle_2000',
    title: 'Two Thousand',
    blurb: 'Juggle 2,000 balls in total.',
    category: 'volume',
  },
  {
    id: 'juggle_week',
    title: 'Juggle Week',
    blurb: 'Complete the daily juggling target on 7 days.',
    category: 'habit',
  },
  {
    id: 'first_cod',
    title: 'Turn And Go',
    blurb: 'Complete a 5-0-5 change-of-direction session.',
    category: 'start',
  },
  {
    id: 'first_yoyo',
    title: 'Box To Box',
    blurb: 'Complete a Yo-Yo shuttle endurance test.',
    category: 'start',
  },
];
