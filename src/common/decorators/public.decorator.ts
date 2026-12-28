import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

// Only labels the route. The auth guard (a later lesson) reads this label
// and lets the request through without a token.
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
