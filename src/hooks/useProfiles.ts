import { useAppData } from './useAppData';
import {
  createProfile,
  deleteProfile,
  editProfile,
  setActiveProfile,
} from '../services/progressService';

export function useProfiles() {
  const data = useAppData();
  const active = data.profiles.find((p) => p.id === data.activeProfileId) ?? null;
  return {
    profiles: data.profiles,
    active,
    create: createProfile,
    edit: editProfile,
    remove: deleteProfile,
    select: setActiveProfile,
  };
}
