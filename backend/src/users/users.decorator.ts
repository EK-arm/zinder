import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface JwtPayload {
  id: string;
  pn: string;
  role: 'Malshab' | 'Recruiter';
}

export const CurrentUser = createParamDecorator(
  (data: keyof JwtPayload | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const user: JwtPayload | undefined = request.user;
    return data ? user?.[data] : user;
  },
);
