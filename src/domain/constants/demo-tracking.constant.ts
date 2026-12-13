/** Mã cố định của dữ liệu minh họa, không trích từ đơn hàng thực tế. */
export const DEMO_CODES = {
  CREATED: 'TRK-20261029-0001',
  AT_HUB: 'TRK-20261029-0002',
  OUT_FOR_DELIVERY: 'TRK-20261029-0003',
  DELIVERED: 'TRK-20261029-0004',
  FAILED_ATTEMPT: 'TRK-20261029-0005',
} as const;

export const SAMPLE_CODES: readonly string[] = [
  DEMO_CODES.AT_HUB, DEMO_CODES.OUT_FOR_DELIVERY, DEMO_CODES.DELIVERED,
];
