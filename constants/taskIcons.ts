import type { ImageSourcePropType } from 'react-native';

export interface TaskIconOption {
  id: string;
  label: string;
  category: string;
  keywords?: string[];
  source: ImageSourcePropType;
}

export const TASK_ICONS: TaskIconOption[] = [
  // General
  {
    id: 'check-mark',
    label: 'Check mark',
    category: 'General',
    keywords: ['done', 'complete', 'task', 'default', 'tick'],
    source: require('../assets/task-icons/check-mark.png'),
  },

  // Morning & sleep
  {
    id: 'alarm-clock',
    label: 'Alarm clock',
    category: 'Morning & sleep',
    keywords: ['wake', 'time', 'morning'],
    source: require('../assets/task-icons/alarm-clock.png'),
  },
  {
    id: 'bed',
    label: 'Bed',
    category: 'Morning & sleep',
    keywords: ['sleep', 'nap', 'make bed'],
    source: require('../assets/task-icons/bed.png'),
  },
  {
    id: 'sunrise',
    label: 'Sunrise',
    category: 'Morning & sleep',
    keywords: ['morning', 'sun', 'wake up'],
    source: require('../assets/task-icons/sunrise.png'),
  },
  {
    id: 'shirt',
    label: 'Shirt',
    category: 'Morning & sleep',
    keywords: ['clothes', 'dressed', 'getting ready'],
    source: require('../assets/task-icons/shirt.png'),
  },

  // Hygiene
  {
    id: 'toothbrush',
    label: 'Toothbrush',
    category: 'Hygiene',
    keywords: ['teeth', 'brush', 'dental'],
    source: require('../assets/task-icons/toothbrush.png'),
  },
  {
    id: 'shower',
    label: 'Shower',
    category: 'Hygiene',
    keywords: ['wash', 'bath'],
    source: require('../assets/task-icons/shower.png'),
  },
  {
    id: 'bathtub',
    label: 'Bathtub',
    category: 'Hygiene',
    keywords: ['bath', 'wash', 'soak'],
    source: require('../assets/task-icons/bathtub.png'),
  },
  {
    id: 'soap',
    label: 'Soap',
    category: 'Hygiene',
    keywords: ['wash', 'clean', 'hands'],
    source: require('../assets/task-icons/soap.png'),
  },
  {
    id: 'skincare',
    label: 'Skincare',
    category: 'Hygiene',
    keywords: ['lotion', 'moisturize', 'face'],
    source: require('../assets/task-icons/skincare.png'),
  },

  // Food & drink
  {
    id: 'coffee',
    label: 'Coffee',
    category: 'Food & drink',
    keywords: ['drink', 'tea', 'morning'],
    source: require('../assets/task-icons/coffee.png'),
  },
  {
    id: 'water',
    label: 'Water',
    category: 'Food & drink',
    keywords: ['drink', 'hydrate'],
    source: require('../assets/task-icons/water.png'),
  },
  {
    id: 'apple',
    label: 'Apple',
    category: 'Food & drink',
    keywords: ['fruit', 'snack', 'eat'],
    source: require('../assets/task-icons/apple.png'),
  },
  {
    id: 'breakfast',
    label: 'Breakfast',
    category: 'Food & drink',
    keywords: ['cook', 'egg', 'food'],
    source: require('../assets/task-icons/breakfast.png'),
  },

  // Exercise & wellness
  {
    id: 'stretch',
    label: 'Stretch',
    category: 'Exercise & wellness',
    keywords: ['exercise', 'flexibility'],
    source: require('../assets/task-icons/stretch.png'),
  },
  {
    id: 'weights',
    label: 'Weights',
    category: 'Exercise & wellness',
    keywords: ['exercise', 'gym', 'workout', 'strength'],
    source: require('../assets/task-icons/weights.png'),
  },
  {
    id: 'meditation',
    label: 'Meditation',
    category: 'Exercise & wellness',
    keywords: ['mindfulness', 'relax', 'breathe'],
    source: require('../assets/task-icons/meditation.png'),
  },
  {
    id: 'running',
    label: 'Running',
    category: 'Exercise & wellness',
    keywords: ['exercise', 'jog', 'cardio'],
    source: require('../assets/task-icons/running.png'),
  },

  // Chores
  {
    id: 'broom',
    label: 'Broom',
    category: 'Chores',
    keywords: ['clean', 'sweep', 'tidy'],
    source: require('../assets/task-icons/broom.png'),
  },
  {
    id: 'laundry',
    label: 'Laundry',
    category: 'Chores',
    keywords: ['washing', 'clothes', 'basket'],
    source: require('../assets/task-icons/laundry.png'),
  },
  {
    id: 'dishes',
    label: 'Dishes',
    category: 'Chores',
    keywords: ['wash up', 'kitchen', 'clean'],
    source: require('../assets/task-icons/dishes.png'),
  },
  {
    id: 'shopping',
    label: 'Shopping',
    category: 'Chores',
    keywords: ['groceries', 'errands', 'cart'],
    source: require('../assets/task-icons/shopping.png'),
  },

  // Work & study
  {
    id: 'book',
    label: 'Book',
    category: 'Work & study',
    keywords: ['read', 'study'],
    source: require('../assets/task-icons/book.png'),
  },
  {
    id: 'laptop',
    label: 'Laptop',
    category: 'Work & study',
    keywords: ['computer', 'work', 'study'],
    source: require('../assets/task-icons/laptop.png'),
  },
  {
    id: 'pencil',
    label: 'Pencil',
    category: 'Work & study',
    keywords: ['write', 'study', 'homework'],
    source: require('../assets/task-icons/pencil.png'),
  },
  {
    id: 'backpack',
    label: 'Backpack',
    category: 'Work & study',
    keywords: ['school', 'bag', 'pack'],
    source: require('../assets/task-icons/backpack.png'),
  },

  // Outdoors & pets
  {
    id: 'dog',
    label: 'Dog',
    category: 'Outdoors & pets',
    keywords: ['pet', 'walk dog'],
    source: require('../assets/task-icons/dog.png'),
  },
  {
    id: 'plant',
    label: 'Plant',
    category: 'Outdoors & pets',
    keywords: ['water plants', 'garden'],
    source: require('../assets/task-icons/plant.png'),
  },
  {
    id: 'walk',
    label: 'Walk',
    category: 'Outdoors & pets',
    keywords: ['walking', 'outside'],
    source: require('../assets/task-icons/walk.png'),
  },

  // Relax & wellbeing
  {
    id: 'music',
    label: 'Music',
    category: 'Relax & wellbeing',
    keywords: ['listen', 'song'],
    source: require('../assets/task-icons/music.png'),
  },
  {
    id: 'tv',
    label: 'TV',
    category: 'Relax & wellbeing',
    keywords: ['television', 'watch', 'show'],
    source: require('../assets/task-icons/tv.png'),
  },
  {
    id: 'phone',
    label: 'Phone',
    category: 'Relax & wellbeing',
    keywords: ['mobile', 'call', 'screen time'],
    source: require('../assets/task-icons/phone.png'),
  },
  {
    id: 'notebook',
    label: 'Notebook',
    category: 'Relax & wellbeing',
    keywords: ['journal', 'write', 'diary'],
    source: require('../assets/task-icons/notebook.png'),
  },
  {
    id: 'pill',
    label: 'Pill',
    category: 'Relax & wellbeing',
    keywords: ['medication', 'medicine', 'vitamins'],
    source: require('../assets/task-icons/pill.png'),
  },
];

export const TASK_ICON_CATEGORIES: string[] = [...new Set(TASK_ICONS.map((icon) => icon.category))];

export function getTaskIcon(id: string): TaskIconOption | undefined {
  return TASK_ICONS.find((icon) => icon.id === id);
}

export function searchTaskIcons(query: string): TaskIconOption[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return TASK_ICONS;
  }

  return TASK_ICONS.filter((icon) => {
    const haystack = [icon.label, icon.category, ...(icon.keywords ?? [])].join(' ').toLowerCase();
    return haystack.includes(trimmed);
  });
}
