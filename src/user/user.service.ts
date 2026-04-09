import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import * as crypto from "node:crypto";
import * as argon from "argon2";

import { UserRepository } from "./user.repository";
import { CreateUserDto } from "./dto/create-user.dto";
import {
  BalanceChanedStatus,
  EventBalanceChangedData,
  EventNameEnum,
  EventTransactionSavedData,
  TransactionType,
} from "./user.types";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UserDto } from "./dto/user.dto";
import { GetUsersFilterDto } from "./dto/get-users-filter.dto";
import { SignInDto } from "./dto/sign-in.dto";

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async create(user: CreateUserDto): Promise<void> {
    const userExist = await this.userRepository.checkExistUser({
      phone: user.phone,
      login: user.login,
    });
    if (userExist) {
      throw new ConflictException("User already exist");
    }

    const salt = crypto.randomBytes(32);
    const hash = await argon.hash(user.password, { salt });

    await this.userRepository.createUser({
      passwordHash: hash,
      passwordSalt: salt.toString("hex"),
      ...user,
    });
  }

  async changeBalance(params: EventTransactionSavedData): Promise<void> {
    const { userId, amount, transactionType, transactionId } = params;
    try {
      const { balance } = await this.userRepository.findById(userId);
      let newBalance;

      if (transactionType == TransactionType.DEPOSIT) {
        newBalance = +balance + amount;
      }

      if (transactionType == TransactionType.WITHDRAWL) {
        newBalance = +balance - +amount;
      }

      if (newBalance < 0) {
        throw new ConflictException("Insufficient funds");
      }

      await this.userRepository.changeBalance({
        userId,
        balance: newBalance.toString(),
      });

      const data: EventBalanceChangedData = {
        transactionId,
        status: BalanceChanedStatus.COMPLETED,
      };

      // await this.kafkaService.produce({
      //   eventName: EventNameEnum.BalanceChanged,
      //   data,
      // });
    } catch (error: unknown) {
      const data: EventBalanceChangedData = {
        transactionId,
        status: BalanceChanedStatus.FAILED,
      };

      // await this.kafkaService.produce({
      //   eventName: EventNameEnum.BalanceChanged,
      //   data,
      // });
    }
  }
  async verification({ login, password }: SignInDto): Promise<boolean> {
    const user = await this.userRepository.findByLogin(login);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    return argon.verify(user.passwordHash, password, {
      secret: Buffer.from(user.passwordSalt),
    });
  }
  async findAll(getUserFilterDto: GetUsersFilterDto): Promise<{
    items: UserDto[];
    total: number;
  }> {
    const { items: users, total } =
      await this.userRepository.findAndCount(getUserFilterDto);
    const dtos = users.map((user) => new UserDto(user));
    return { items: dtos, total };
  }

  findOne(id: string) {
    return this.userRepository.findById(id);
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return this.userRepository.updateUser({ userId: id, ...updateUserDto });
  }

  async remove(id: string) {
    const user = await this.userRepository.findById(id);
    // await this.redis.del(user.login);

    return this.userRepository.deleteUser(id);
  }
}
