import test from 'node:test';
import assert from 'node:assert/strict';
import { SHIPPED, featureProblems } from '../src/data/features.ts';

const all = (value) => Object.fromEntries(Object.keys(SHIPPED).map((key) => [key, value]));

test('an unreleased capability needs the coming-soon label next to it', () => {
  assert.equal(featureProblems('各家模型按步分工', all(false)).length, 1);
  assert.equal(featureProblems(`工坊市场与订阅分成${'。'.repeat(80)}即将开放`, all(false)).length, 1);
  assert.deepEqual(featureProblems('即将开放\n让最擅长的 AI，各干各的活', all(false)), []);
});

test('a shipped capability needs no label', () => {
  assert.deepEqual(featureProblems('工坊市场与订阅分成', all(true)), []);
});
