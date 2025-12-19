
import { TREE_HEIGHT, TREE_RADIUS } from '../constants';

export const getRandomInSphere = (radius: number): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = radius * Math.cbrt(Math.random());
  return [
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta) + 5,
    r * Math.cos(phi)
  ];
};

export const getRandomOnTree = (): [number, number, number] => {
  const y = Math.random() * TREE_HEIGHT;
  const currentRadius = ((TREE_HEIGHT - y) / TREE_HEIGHT) * TREE_RADIUS;
  const theta = Math.random() * 2 * Math.PI;
  const r = Math.sqrt(Math.random()) * currentRadius;
  return [
    r * Math.cos(theta),
    y - 2,
    r * Math.sin(theta)
  ];
};
