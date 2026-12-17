export const RESPONSE_CODES = {
  // success
  'dw-succ-200': 'dw-succ-200',
  'dw-succ-201': 'dw-succ-201',

  // system
  'err-sys-br-01': 'err-sys-br-01',
  'err-sys-ise-01': 'err-sys-ise-01',

  // vault events
  'err-evt-sv-01': 'err-evt-sv-01',
} as const;

export type ResponseCode = (typeof RESPONSE_CODES)[keyof typeof RESPONSE_CODES];

export const RESPONSE_CODE_MESSAGES: Record<ResponseCode, string> = {
  [RESPONSE_CODES['dw-succ-200']]: 'Api request is success',
  [RESPONSE_CODES['dw-succ-201']]: 'Api request is created successfully',
  [RESPONSE_CODES['err-sys-br-01']]: 'Bad request',
  [RESPONSE_CODES['err-sys-ise-01']]: 'Internal server error',
  [RESPONSE_CODES['err-evt-sv-01']]: 'Failed to save vault events',
};
