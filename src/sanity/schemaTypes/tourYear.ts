export default {
  name: 'tourYear',
  title: 'Tour Years',
  type: 'document',
  fields: [
    {
      name: 'year',
      title: 'Year (e.g. 2027, 2028, 2029)',
      type: 'number',
      description: 'Enter the calendar year (e.g. 2027). Years are automatically sorted chronologically on the website.',
      validation: (Rule: any) =>
        Rule.required()
          .integer()
          .min(2024)
          .max(2100)
          .error('Please enter a valid 4-digit year (e.g. 2027).'),
    },
    {
      name: 'title',
      title: 'Display Label (Optional)',
      type: 'string',
      description: 'Optional subtitle or label for this year (e.g. "2027 Holiday Calendar").',
    },
    {
      name: 'isActive',
      title: 'Visible on Website',
      type: 'boolean',
      description: 'Turn off to temporarily hide this entire year and its months from the website without deleting any tours.',
      initialValue: true,
    },
    {
      name: 'description',
      title: 'Year Overview Note (Optional)',
      type: 'text',
      rows: 2,
      description: 'Short note displayed under this year heading on the website.',
    },
    {
      name: 'months',
      title: 'Months in this Year',
      type: 'array',
      description: 'Add or create the months you want to publish for this year (automatically sorted Jan–Dec on the website). Inside each month, you can add its tour packages.',
      of: [
        {
          type: 'reference',
          to: [{ type: 'tourMonth' }],
        },
      ],
    },
  ],
  orderings: [
    {
      title: 'Year (Chronological)',
      name: 'yearAsc',
      by: [{ field: 'year', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      year: 'year',
      title: 'title',
      isActive: 'isActive',
    },
    prepare({ year, title, isActive }: { year?: number; title?: string; isActive?: boolean }) {
      const statusBadge = isActive === false ? '🚫 Hidden' : '✅ Active';
      return {
        title: year ? `${year}${title ? ` — ${title}` : ''}` : 'Untitled Year',
        subtitle: statusBadge,
      };
    },
  },
};
