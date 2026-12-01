export function usesMissileTracking(projectile) {
  return ['Rocket', 'LongDistanceMissile'].includes(projectile?.MissileType);
}

export function projectileTracking(projectile) {
  return projectile?.TrackingDamage ?? (usesMissileTracking(projectile) ? projectile.ShieldDamage : 0) ?? 0;
}

export function projectileShieldDamage(projectile) {
  return usesMissileTracking(projectile) ? 0 : projectile?.ShieldDamage ?? 0;
}
