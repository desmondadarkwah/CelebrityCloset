import { Brand } from './brand.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import { CreateBrandInput } from './brand.validation';

export async function listBrands() {
  return Brand.find({ isActive: true }).sort({ name: 1 }).lean();
}

export async function createBrand(input: CreateBrandInput) {
  try {
    return await Brand.create(input);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AppError('This brand already exists', 409);
    }
    throw err;
  }
}