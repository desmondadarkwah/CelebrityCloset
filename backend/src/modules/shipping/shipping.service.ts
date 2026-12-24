import { Country } from './country.model';
import { ShippingZone } from './shippingZone.model';
import { AppError } from '../../utils/AppError';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import {
  MethodInput,
  CreateZoneInput,
  UpdateZoneInput,
  CreateCountryInput,
  UpdateCountryInput,
} from './shipping.validation';

// Public list of countries we ship to, with their delivery options
export async function listEnabledCountries() {
  return Country.find({ enabled: true })
    .sort({ name: 1 })
    .select('code name currency sizeRegion zone')
    .populate({ path: 'zone', model: ShippingZone, select: 'name methods' })
    .lean();
}

// freeOver: null means "no threshold", so leave the field out entirely
function cleanMethod({ freeOver, ...rest }: MethodInput) {
  return freeOver == null ? rest : { ...rest, freeOver };
}

// ---------- Admin: zones ----------

// Every zone with its countries (enabled and disabled)
export async function listZonesForAdmin() {
  const [zones, countries] = await Promise.all([
    ShippingZone.find().sort({ name: 1 }).lean(),
    Country.find().sort({ name: 1 }).lean(),
  ]);

  return zones.map((z) => ({
    ...z,
    countries: countries.filter((c) => String(c.zone) === String(z._id)),
  }));
}

export async function createZone(input: CreateZoneInput) {
  try {
    const zone = await ShippingZone.create({ name: input.name, methods: input.methods.map(cleanMethod) });
    return zone.toObject();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new AppError('A zone with this name already exists', 409);
    throw err;
  }
}

export async function updateZone(id: string, input: UpdateZoneInput) {
  const zone = await ShippingZone.findById(id);
  if (!zone) throw new AppError('Shipping zone not found', 404);

  if (input.name !== undefined) zone.name = input.name;
  if (input.methods) zone.set('methods', input.methods.map(cleanMethod));

  try {
    await zone.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new AppError('Another zone already has this name', 409);
    throw err;
  }
  return zone.toObject();
}

// ---------- Admin: countries ----------

export async function createCountry(input: CreateCountryInput) {
  if (!(await ShippingZone.exists({ _id: input.zone }))) {
    throw new AppError('Shipping zone not found', 404);
  }
  try {
    const country = await Country.create(input);
    return country.toObject();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new AppError('This country is already set up', 409);
    throw err;
  }
}

// Switch on/off, or move to another zone
export async function updateCountry(id: string, input: UpdateCountryInput) {
  if (input.zone && !(await ShippingZone.exists({ _id: input.zone }))) {
    throw new AppError('Shipping zone not found', 404);
  }
  const country = await Country.findByIdAndUpdate(id, input, {
    returnDocument: 'after',
    runValidators: true,
  }).lean();
  if (!country) throw new AppError('Country not found', 404);
  return country;
}