export interface ProviderDTO {
  id: string;
  value: string;
  label: string;
  desc: string;
  hasKey: boolean;
  models: { id: string; value: string; label: string; desc: string }[];
}

export interface CreateProviderInput {
  value: string;
  label: string;
  description?: string;
}

export interface UpdateProviderInput {
  label?: string;
  description?: string;
  active?: boolean;
}

export interface ProviderRepository {
  listActive(): Promise<ProviderDTO[]>;
  create(input: CreateProviderInput): Promise<{ id: string; value: string }>;
  update(id: string, input: UpdateProviderInput): Promise<{ id: string }>;
  delete(id: string): Promise<void>;
}
