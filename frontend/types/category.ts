export interface CategoryCrumb {
  _id: string;
  name: string;
  slug: string;
}

export interface ResolvedCategory extends CategoryCrumb {
  breadcrumb: CategoryCrumb[];
  children: CategoryCrumb[];
}