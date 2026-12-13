/** Mã cố định của dữ liệu minh họa, không trích từ đơn hàng thực tế. */
export const DEMO_CODES = {
  CREATED: 'TRK-20261029-0001',
  AT_HUB: 'TRK-20261029-0002',
  IN_TRANSIT: 'TRK-20261029-0003',
  DELIVERED: 'TRK-20261029-0004',
  FAILED: 'TRK-20261029-0005',
} as const;

export const SAMPLE_CODES: readonly string[] = [
  DEMO_CODES.AT_HUB, DEMO_CODES.IN_TRANSIT, DEMO_CODES.DELIVERED,
];
