import { Country } from './country.model';
import { ShippingZone } from './shippingZone.model';

// Public list of countries we ship to, with their delivery options
export async function listEnabledCountries() {
  return Country.find({ enabled: true })
    .sort({ name: 1 })
    .select('code name currency sizeRegion zone')
    .populate({ path: 'zone', model: ShippingZone, select: 'name methods' })
    .lean();
}