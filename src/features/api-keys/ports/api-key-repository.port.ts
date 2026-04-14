export interface ApiKeyListItem {
  id: string;
  providerId: string;
  label: string;
  createdAt: Date;
  provider: { value: string; label: string };
}

export interface ApiKeyRepository {
  list(providerId?: string): Promise<ApiKeyListItem[]>;
  create(providerId: string, key: string, label?: string): Promise<{ id: string; label: string }>;
  update(id: string, data: { key?: string; label?: string }): Promise<{ id: string; label: string }>;
  delete(id: string): Promise<void>;
}
