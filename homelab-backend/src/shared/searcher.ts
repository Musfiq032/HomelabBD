import { IFilters } from '../interfaces/queryFilters';

const searcher = (filters: IFilters, arrayOfSearchFields: string[]) => {
  const { search, ...filtersData } = filters;
  const andConditions = [];

  if (Object.keys(filtersData).length) {
    andConditions.push({
      $and: Object.entries(filtersData).map(([field, value]) => {
        return {
          [field]: value,
        };
      }),
    });
  }

  // List of unsafe characters for search
  // eslint-disable-next-line no-useless-escape
  const unsafeCharacters = /[\[\]\\*|{}()<>^$+?.]/g;

  // Sanitize the search string
  const sanitizedSearch =
    typeof search === 'string'
      ? search.replace(unsafeCharacters, '').trim() // Sanitize if it's a string
      : search?.toString().replace(unsafeCharacters, '').trim(); // Convert to string if it's a number

  // the search should be push last
  if (search) {
    andConditions.push({
      $or: arrayOfSearchFields.map((field: string) => ({
        [field]: {
          $regex: sanitizedSearch,
          $options: 'i',
        },
      })),
    });
  }

  const conditions = andConditions.length > 0 ? { $and: andConditions } : {};

  return conditions;
};

export default searcher;
