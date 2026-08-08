const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
];

const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
];

function convertLessThanThousand(num: number): string {
  let str = '';
  if (num >= 100) {
    str += ONES[Math.floor(num / 100)] + ' Hundred ';
    num %= 100;
  }
  if (num >= 20) {
    str += TENS[Math.floor(num / 10)] + ' ';
    num %= 10;
  }
  if (num > 0) {
    str += ONES[num] + ' ';
  }
  return str.trim();
}

/**
 * Converts a number to Indian Rupees in words (e.g., "Rupees One Lakh Fifty Thousand Only")
 */
export function numberToWordsIndian(amount: number): string {
  if (amount === 0) return 'Rupees Zero Only';

  const roundAmt = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - roundAmt) * 100);

  let crore = Math.floor(roundAmt / 10000000);
  let remainder = roundAmt % 10000000;

  let lakh = Math.floor(remainder / 100000);
  remainder %= 100000;

  let thousand = Math.floor(remainder / 1000);
  remainder %= 1000;

  let hundred = remainder;

  let words = 'Rupees ';

  if (crore > 0) {
    words += convertLessThanThousand(crore) + ' Crore ';
  }
  if (lakh > 0) {
    words += convertLessThanThousand(lakh) + ' Lakh ';
  }
  if (thousand > 0) {
    words += convertLessThanThousand(thousand) + ' Thousand ';
  }
  if (hundred > 0) {
    words += convertLessThanThousand(hundred) + ' ';
  }

  words = words.trim();

  if (paise > 0) {
    words += ' and ' + convertLessThanThousand(paise) + ' Paise';
  }

  words += ' Only';

  return words.replace(/\s+/g, ' ');
}
