const MONTH_OPTIONS = [
  { title: 'January (1)', value: 1 },
  { title: 'February (2)', value: 2 },
  { title: 'March (3)', value: 3 },
  { title: 'April (4)', value: 4 },
  { title: 'May (5)', value: 5 },
  { title: 'June (6)', value: 6 },
  { title: 'July (7)', value: 7 },
  { title: 'August (8)', value: 8 },
  { title: 'September (9)', value: 9 },
  { title: 'October (10)', value: 10 },
  { title: 'November (11)', value: 11 },
  { title: 'December (12)', value: 12 },
];

const MONTH_NAMES: Record<number, string> = {
  1: 'January',
  2: 'February',
  3: 'March',
  4: 'April',
  5: 'May',
  6: 'June',
  7: 'July',
  8: 'August',
  9: 'September',
  10: 'October',
  11: 'November',
  12: 'December',
};

const STATUS_LABELS: Record<string, string> = {
  available: 'Available',
  coming_soon: 'Coming Soon',
  fully_booked: 'Fully Booked',
  hidden: 'Hidden',
};

export default {
  name: 'tourMonth',
  title: 'Tour Months',
  type: 'document',
  fields: [
    {
      name: 'yearRef',
      title: 'Associated Year (Optional if added inside a Tour Year)',
      type: 'reference',
      to: [{ type: 'tourYear' }],
      description: 'Select the year this month belongs to (e.g. 2027 or 2028). Optional if you already added this month inside a Tour Year.',
    },
    {
      name: 'monthNumber',
      title: 'Month',
      type: 'number',
      options: {
        list: MONTH_OPTIONS,
        layout: 'dropdown',
      },
      description: 'Select the calendar month (January – December).',
      validation: (Rule: any) =>
        Rule.required()
          .integer()
          .min(1)
          .max(12)
          .error('Please select a month between January and December.'),
    },
    {
      name: 'status',
      title: 'Month Status',
      type: 'string',
      options: {
        list: [
          { title: 'Available (Show tours & allow booking)', value: 'available' },
          { title: 'Coming Soon (Show month even before tours are added)', value: 'coming_soon' },
          { title: 'Fully Booked (Show tours with Fully Booked badge)', value: 'fully_booked' },
          { title: 'Hidden (Do not show on website)', value: 'hidden' },
        ],
        layout: 'radio',
      },
      initialValue: 'available',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'isVisible',
      title: 'Visible on Website',
      type: 'boolean',
      description: 'Uncheck to disable/hide this month safely without deleting any associated tour packages.',
      initialValue: true,
    },
    {
      name: 'badgeText',
      title: 'Optional Highlight Badge (e.g. Early Bird, Puja Special)',
      type: 'string',
    },
    {
      name: 'description',
      title: 'Optional Month Description',
      type: 'text',
      rows: 2,
      description: 'Shown when visitors select this month (especially helpful for Coming Soon months).',
    },
    {
      name: 'packages',
      title: 'Tour Packages for this Month',
      type: 'array',
      description: 'Add existing tour packages or create new ones for this month. They will automatically appear under this Year & Month on the website.',
      of: [
        {
          type: 'reference',
          to: [{ type: 'tourPackage' }],
        },
      ],
    },
  ],
  orderings: [
    {
      title: 'Year & Month (Chronological)',
      name: 'yearMonthAsc',
      by: [
        { field: 'yearRef.year', direction: 'asc' },
        { field: 'monthNumber', direction: 'asc' },
      ],
    },
  ],
  preview: {
    select: {
      year: 'yearRef.year',
      monthNumber: 'monthNumber',
      status: 'status',
      isVisible: 'isVisible',
    },
    prepare({
      year,
      monthNumber,
      status,
      isVisible,
    }: {
      year?: number;
      monthNumber?: number;
      status?: string;
      isVisible?: boolean;
    }) {
      const mName = monthNumber ? MONTH_NAMES[monthNumber] || `Month ${monthNumber}` : 'Select Month';
      const sLabel = isVisible === false ? 'Hidden (Disabled)' : STATUS_LABELS[status || 'available'] || 'Available';
      return {
        title: `${mName}${year ? ` ${year}` : ''}`,
        subtitle: `Status: ${sLabel}`,
      };
    },
  },
};
