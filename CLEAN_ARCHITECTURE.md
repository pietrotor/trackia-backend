# Clean Architecture Lite - Guía de Implementación

Este proyecto ha sido migrado exitosamente a **Clean Architecture Lite** sin usar CQRS ni eventos, manteniendo la simplicidad pero con una clara separación de responsabilidades.

## 📁 Estructura de Capas

```
src/
├── domain/                    # Capa de Dominio (núcleo puro)
│   ├── user/
│   │   ├── entities/         # Entidades de negocio con lógica
│   │   ├── repositories/     # Interfaces (contratos/puertos)
│   │   └── value-objects/    # Enums, tipos y objetos de valor
│   └── common/
│       └── exceptions/       # Excepciones de dominio
│
├── application/              # Capa de Aplicación (casos de uso)
│   ├── user/
│   │   ├── use-cases/       # Lógica de aplicación
│   │   └── dto/             # DTOs de entrada/salida
│   └── common/
│       └── dto/             # DTOs compartidos
│
├── infrastructure/           # Capa de Infraestructura (adaptadores)
│   ├── persistence/
│   │   ├── drizzle/
│   │   │   ├── schema/      # Schemas de base de datos
│   │   │   ├── mappers/     # Conversión Schema ↔ Entity
│   │   │   └── drizzle.service.ts
│   │   └── repositories/    # Implementaciones de repositorios
│   ├── auth/
│   │   ├── bcrypt/          # Servicio de encriptación
│   │   └── jwt/             # Estrategia JWT y payload
│   └── config/
│
└── interface/                # Capa de Interfaz (controllers)
    └── http/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.module.ts
        │   ├── guards/      # Guards de autenticación
        │   └── decorators/  # Decoradores personalizados
        └── seed/
```

## 🎯 Regla de Dependencia

```
Interface → Application → Domain
       ↘  Infrastructure ↗
```

- **Domain**: No depende de nadie (núcleo puro)
- **Application**: Solo depende de Domain
- **Infrastructure**: Implementa contratos de Domain
- **Interface**: Coordina todo usando Application

## 🔗 Path Aliases (Importaciones Limpias)

El proyecto usa **path aliases** de TypeScript para evitar importaciones relativas largas:

```typescript
// ❌ Antes (confuso y difícil de mantener)
import { User } from '../../../../domain/user/entities/user.entity';
import { UserRepository } from '../../../domain/user/repositories/user.repository';

// ✅ Ahora (limpio y claro)
import { User } from '@domain/user/entities/user.entity';
import { UserRepository } from '@domain/user/repositories/user.repository';
```

### Aliases Configurados

| Alias | Ruta | Uso |
|-------|------|-----|
| `@domain/*` | `src/domain/*` | Entidades, repositorios (interfaces), value objects |
| `@application/*` | `src/application/*` | Use cases, DTOs |
| `@infrastructure/*` | `src/infrastructure/*` | Implementaciones de repositorios, servicios |
| `@interface/*` | `src/interface/*` | Controllers, guards, decorators |

### Ejemplos de Uso

```typescript
// En Infrastructure (implementación de repositorio)
import { User } from '@domain/user/entities/user.entity';
import { UserRepository } from '@domain/user/repositories/user.repository';

// En Application (use case)
import { UserRepository, USER_REPOSITORY } from '@domain/user/repositories/user.repository';
import { BcryptService } from '@infrastructure/auth/bcrypt/bcrypt.service';
import { CreateUserDto } from '@application/user/dto/create-user.dto';

// En Interface (controller)
import { CreateUserUseCase } from '@application/user/use-cases/create-user.use-case';
import { User } from '@domain/user/entities/user.entity';
import { Role } from '@domain/user/value-objects/role.vo';
```

**Nota**: Los path aliases solo funcionan dentro de cada capa. Para archivos en la misma carpeta o subcarpetas cercanas, usa importaciones relativas normales (`./` o `../`).

## 🧱 Capas Explicadas

### 1. Domain Layer (Dominio)

**Responsabilidad**: Contiene la lógica de negocio pura y las reglas del dominio.

#### Entidades (`entities/`)
```typescript
// src/domain/user/entities/user.entity.ts
export class User {
  constructor(
    public readonly id: string,
    public readonly name: string,
    // ...más campos
  ) {}

  // Métodos de lógica de negocio
  hasRole(role: Role): boolean {
    return this.roles.includes(role);
  }

  isAdmin(): boolean {
    return this.hasRole(Role.ADMIN);
  }
}
```

#### Repositorios - Interfaces (`repositories/`)
```typescript
// src/domain/user/repositories/user.repository.ts
export interface UserRepository {
  create(user: CreateUserData): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  // ...más métodos
}

export const USER_REPOSITORY = 'UserRepository'; // Token de inyección
```

#### Value Objects (`value-objects/`)
```typescript
// src/domain/user/value-objects/role.vo.ts
export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER',
}
```

### 2. Application Layer (Aplicación)

**Responsabilidad**: Coordina la lógica de aplicación (casos de uso).

#### Use Cases (`use-cases/`)
```typescript
// src/application/user/use-cases/create-user.use-case.ts
@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    private readonly bcryptService: BcryptService,
    private readonly jwtService: JwtService,
  ) {}

  async execute(dto: CreateUserDto) {
    // Lógica del caso de uso
    const hashedPassword = this.bcryptService.hashSync(dto.password);
    const user = await this.userRepository.create({...});
    return { ...user, token: this.jwtService.sign({...}) };
  }
}
```

#### DTOs (`dto/`)
```typescript
// src/application/user/dto/create-user.dto.ts
export class CreateUserDto {
  @IsString()
  @IsEmail()
  email: string;

  // ...más validaciones
}
```

### 3. Infrastructure Layer (Infraestructura)

**Responsabilidad**: Implementa los contratos del dominio con tecnologías específicas.

#### Mappers (`mappers/`)
```typescript
// src/infrastructure/persistence/drizzle/mappers/user.mapper.ts
export class UserMapper {
  static toDomain(schema: UserSchema): User {
    return new User(
      schema.id,
      schema.name,
      // ...
    );
  }

  static toPersistence(domain: User) {
    return {
      id: domain.id,
      name: domain.name,
      // ...
    };
  }
}
```

#### Repository Implementation (`repositories/`)
```typescript
// src/infrastructure/persistence/repositories/user.repository.impl.ts
@Injectable()
export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(user: CreateUserData): Promise<User> {
    const [created] = await this.drizzle.db
      .insert(users)
      .values({...})
      .returning();

    return UserMapper.toDomain(created);
  }
}
```

### 4. Interface Layer (Interfaz)

**Responsabilidad**: Expone la funcionalidad a través de HTTP (controllers).

#### Controllers (`controllers/`)
```typescript
// src/interface/http/auth/auth.controller.ts
@Controller('auth')
export class AuthController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase,
  ) {}

  @Post('register')
  createUser(@Body() dto: CreateUserDto) {
    return this.createUserUseCase.execute(dto);
  }
}
```

## 🔌 Inyección de Dependencias

La inyección de dependencias se configura en los módulos de NestJS:

```typescript
// src/interface/http/auth/auth.module.ts
@Module({
  imports: [DrizzleModule, JwtModule, PassportModule],
  controllers: [AuthController],
  providers: [
    // Use Cases
    CreateUserUseCase,
    LoginUserUseCase,

    // Infrastructure Services
    BcryptService,
    JwtStrategy,

    // Repository Implementation (DI)
    {
      provide: USER_REPOSITORY,      // Token del dominio
      useClass: DrizzleUserRepository, // Implementación de infrastructure
    },
  ],
  exports: [USER_REPOSITORY], // Para otros módulos
})
export class AuthModule {}
```

## 📝 Cómo Agregar una Nueva Funcionalidad

### Ejemplo: Agregar "Orders"

#### 1. **Domain Layer**
```bash
mkdir -p src/domain/order/{entities,repositories,value-objects}
```

```typescript
// src/domain/order/entities/order.entity.ts
export class Order {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly total: number,
    public readonly status: OrderStatus,
  ) {}

  canBeCancelled(): boolean {
    return this.status === OrderStatus.PENDING;
  }
}

// src/domain/order/repositories/order.repository.ts
export interface OrderRepository {
  create(data: CreateOrderData): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findByUserId(userId: string): Promise<Order[]>;
}

export const ORDER_REPOSITORY = 'OrderRepository';
```

#### 2. **Infrastructure Layer**
```typescript
// src/infrastructure/persistence/drizzle/schema/order.schema.ts
export const orders = pgTable('Order', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('userId').notNull(),
  total: decimal('total', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

// src/infrastructure/persistence/drizzle/mappers/order.mapper.ts
export class OrderMapper {
  static toDomain(schema: OrderSchema): Order {
    return new Order(
      schema.id,
      schema.userId,
      parseFloat(schema.total),
      schema.status as OrderStatus,
    );
  }
}

// src/infrastructure/persistence/repositories/order.repository.impl.ts
@Injectable()
export class DrizzleOrderRepository implements OrderRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(data: CreateOrderData): Promise<Order> {
    const [created] = await this.drizzle.db
      .insert(orders)
      .values(data)
      .returning();
    return OrderMapper.toDomain(created);
  }
}
```

#### 3. **Application Layer**
```typescript
// src/application/order/use-cases/create-order.use-case.ts
@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
  ) {}

  async execute(dto: CreateOrderDto) {
    const order = await this.orderRepository.create({
      userId: dto.userId,
      total: dto.total,
      status: OrderStatus.PENDING,
    });
    return order;
  }
}

// src/application/order/dto/create-order.dto.ts
export class CreateOrderDto {
  @IsUUID()
  userId: string;

  @IsNumber()
  @Min(0)
  total: number;
}
```

#### 4. **Interface Layer**
```typescript
// src/interface/http/order/order.controller.ts
@Controller('orders')
export class OrderController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
  ) {}

  @Post()
  @Auth()
  createOrder(@Body() dto: CreateOrderDto) {
    return this.createOrderUseCase.execute(dto);
  }
}

// src/interface/http/order/order.module.ts
@Module({
  imports: [AuthModule],
  controllers: [OrderController],
  providers: [
    CreateOrderUseCase,
    {
      provide: ORDER_REPOSITORY,
      useClass: DrizzleOrderRepository,
    },
  ],
})
export class OrderModule {}
```

## ✅ Ventajas de Esta Arquitectura

1. **Testeable**: Mockear repositorios es trivial
2. **Mantenible**: Cada capa tiene responsabilidad única
3. **Escalable**: Fácil agregar nuevos casos de uso
4. **Agnóstico**: Cambiar Drizzle por TypeORM solo afecta infrastructure
5. **MVP-friendly**: Sin CQRS, eventos ni complejidad extra
6. **Separación clara**: Lógica de negocio independiente de frameworks

## 🧪 Testing

### Unit Tests (Use Cases)
```typescript
describe('CreateUserUseCase', () => {
  it('should create a user', async () => {
    const mockRepository: UserRepository = {
      create: jest.fn().mockResolvedValue(mockUser),
    };

    const useCase = new CreateUserUseCase(
      mockRepository,
      mockBcryptService,
      mockJwtService,
    );

    const result = await useCase.execute(createUserDto);
    expect(result).toBeDefined();
  });
});
```

### Integration Tests (Controllers)
```typescript
describe('AuthController (e2e)', () => {
  it('/auth/register (POST)', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send(createUserDto)
      .expect(201);
  });
});
```

## 🚀 Próximos Pasos

1. **Agregar más módulos** siguiendo el mismo patrón (Orders, Products, etc.)
2. **Implementar testing** para use cases y controllers
3. **Agregar validaciones** de dominio en las entidades
4. **Documentar APIs** con Swagger
5. **Implementar logging** y monitoring

## 📚 Recursos

- [Clean Architecture (Uncle Bob)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Domain-Driven Design](https://martinfowler.com/tags/domain%20driven%20design.html)

---

**Nota**: Esta arquitectura está diseñada para ser simple pero escalable. No uses CQRS ni eventos a menos que realmente los necesites. Mantén el MVP simple y evoluciona cuando sea necesario.
