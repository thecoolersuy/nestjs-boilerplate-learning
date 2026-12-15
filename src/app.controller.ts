import {
  Controller,
  Get,
  Param,
  Post,
  Put,
  Patch,
  Delete,
  Body,
} from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/greet')
  getGreet() {
    return 'Hello greet';
  }
  @Get('/greet/:name')
  getGreetWithName(@Param('name') myName: string) {
    return 'Hello' + myName;
  }

  @Post('/create')
  createData(@Body() myData: any) {
    const { name, age } = myData;
    return 'Created:' + name;
  }

  @Put('/update/:uuid')
  updateData(
    @Param('uuid') myUuid: string,
    @Body() newData: { name: string; age: number },
  ) {
    const { name, age } = newData;
    return { fullName: name, age: age, lid: myUuid };
  }

  @Delete('/delete/my/:uuid')
  deleteData(@Param('uuid') myUuid: string) {
    if (myUuid === '123') {
      return 'Deleted';
    }
    return 'Not Deleted:';
  }
}
