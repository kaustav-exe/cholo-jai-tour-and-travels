export default {
  name: 'tourCategory',
  title: 'Tour Categories',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Category Title (e.g. Special Group Tour)',
      type: 'string',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'key',
      title: 'Category Key',
      type: 'string',
      options: {
        list: [
          { title: 'Special Group Tour (special_group)', value: 'special_group' },
          { title: 'Couple Tour Package (couple)', value: 'couple' },
          { title: 'Group Tour Packages (group)', value: 'group' },
          { title: 'Private Group Packages (private_group)', value: 'private_group' },
        ],
      },
      description: 'Matches the category checkboxes on Tour Packages.',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'subtitle',
      title: 'Short Subtitle',
      type: 'string',
      description: 'e.g. "Handpicked group departures" or "Romantic getaways for couples"',
    },
    {
      name: 'badge',
      title: 'Optional Badge (e.g. Popular, Best Value)',
      type: 'string',
    },
    {
      name: 'coverImage',
      title: 'Category Cover Image (Optional)',
      type: 'image',
      options: { hotspot: true },
    },
    {
      name: 'isActive',
      title: 'Visible on Website',
      type: 'boolean',
      initialValue: true,
    },
    {
      name: 'sortOrder',
      title: 'Sort Order',
      type: 'number',
      initialValue: 0,
    },
  ],
  orderings: [
    {
      title: 'Sort Order',
      name: 'sortOrderAsc',
      by: [{ field: 'sortOrder', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'subtitle',
      isActive: 'isActive',
      media: 'coverImage',
    },
    prepare({ title, subtitle, isActive, media }: any) {
      return {
        title: title || 'Untitled Category',
        subtitle: `${isActive === false ? '🚫 Hidden • ' : ''}${subtitle || ''}`,
        media,
      };
    },
  },
};
