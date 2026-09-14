export interface Permission {
  id: string;
  key: string;
  name: string;
  resource:
    | "USER"
    | "ROLE"
    | "PERMISSION"
    | "CATEGORY"
    | "SUBCATEGORY"
    | "PRODUCT"
    | "CUSTOMER"
    | "SUPPLIER";
  action: "UPDATE" | "CREATE" | "DELETE" | "READ";
  createdAt: string;
  updatedAt: string;
}
