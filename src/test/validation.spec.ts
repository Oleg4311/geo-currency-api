import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateCountryDto } from '../country/dto/create-country.dto';
import { UpdateStatusDto } from '../country/dto/update-status.dto';

const pipe = new ValidationPipe({ whitelist: true, transform: true });
const body = (metatype: ArgumentMetadata['metatype']): ArgumentMetadata => ({
  type: 'body',
  metatype,
});

const valid = {
  name: 'France',
  isoCode: 'FR',
  currencies: [{ code: 'EUR', name: 'Euro' }],
};

describe('Валидация запросов', () => {
  it('принимает страну без isActive и отбрасывает лишние поля', async () => {
    const result = await pipe.transform({ ...valid, extra: 1 }, body(CreateCountryDto));
    expect(result).toEqual(valid);
  });

  it.each([
    ['без названия', { ...valid, name: undefined }],
    ['с пустым списком валют', { ...valid, currencies: [] }],
    ['с валютой без кода', { ...valid, currencies: [{ name: 'Euro' }] }],
  ])('отклоняет страну %s', async (_title, input) => {
    await expect(pipe.transform(input, body(CreateCountryDto))).rejects.toThrow(
      BadRequestException,
    );
  });

  it('отклоняет нелогический isActive', async () => {
    await expect(pipe.transform({ isActive: 'no' }, body(UpdateStatusDto))).rejects.toThrow(
      BadRequestException,
    );
  });

  it('проверяет формат идентификатора', () => {
    const idPipe = new ParseObjectIdPipe();
    expect(idPipe.transform('507f1f77bcf86cd799439011')).toBe('507f1f77bcf86cd799439011');
    expect(() => idPipe.transform('abc')).toThrow(BadRequestException);
  });
});
