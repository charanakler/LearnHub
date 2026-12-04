import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { LiveClassesController } from './live-classes.controller';
import { LiveClassesService } from './live-classes.service';

describe('LiveClassesController', () => {
  let controller: LiveClassesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LiveClassesController],
      providers: [{
        provide: LiveClassesService,
        useValue: {
          create: jest.fn(),
          upcomingForStudent: jest.fn(),
          findByCourse: jest.fn(),
          remove: jest.fn(),
        },
      }],
    }).compile();

    controller = module.get<LiveClassesController>(LiveClassesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
