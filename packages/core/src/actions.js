export const ACTION_TYPES = {
  documentation: ['note'],
  control: ['batch', 'condition', 'select', 'loop', 'try', 'sleep', 'callAction'],
  expression: ['chain', 'formula'],
  data: ['saveData', 'loadTable', 'saveTable', 'setObjectValues', 'setNewData', 'createComponents'],
  navigation: ['activity', 'makeRoot', 'goHome', 'goBack', 'gogoBack'],
  feedback: ['log', 'alert', 'toast', 'sound'],
  hostEvent: ['start', 'stop', 'timeline', 'transition', 'mediaControl', 'easySelect', 'addNewRow', 'ensureVisible', 'updateRows', 'addNewBlock'],
  io: ['callApi', 'command', 'shell'],
  unsafe: ['script', 'custom', 'saveFile', 'openFile', 'filePicker', 'imagePicker', 'sendEmail', 'sendSms', 'sendPush']
};

export const ALL_ACTION_TYPES = Object.freeze(
  Object.values(ACTION_TYPES).flat()
);

export const KNOWN_ACTION_TYPES = new Set(ALL_ACTION_TYPES);

export const SYMBOLIC_ACTION_TYPES = new Set([
  ...ACTION_TYPES.io,
  ...ACTION_TYPES.navigation,
  ...ACTION_TYPES.data,
  ...ACTION_TYPES.hostEvent,
  ...ACTION_TYPES.feedback
]);

export const UNSAFE_ACTION_TYPES = new Set(ACTION_TYPES.unsafe);

export function getActionCategory(type) {
  for (const [category, types] of Object.entries(ACTION_TYPES)) {
    if (types.includes(type)) return category;
  }
  return 'unknown';
}

export function isKnownActionType(type) {
  return KNOWN_ACTION_TYPES.has(type);
}

export function isUnsafeActionType(type) {
  return UNSAFE_ACTION_TYPES.has(type);
}
