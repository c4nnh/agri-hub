import { Injectable } from "@nestjs/common";
import { Role, User } from "@prisma/client";

@Injectable()
export class UsersService {
  transformCurrentUser(user: User) {
    return {
      id: user.id,
      name: user.name || user.username,
      phone: user.phone,
      email: user.email,
      username: user.username,
      role: user.role,
    };
  }
}
