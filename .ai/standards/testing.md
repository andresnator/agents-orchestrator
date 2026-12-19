# Testing (T)

These rules are binding for each agent that works in this repository.

- **T1** Write no test that cannot fail: use literal expected values, and make sure that the test fails when its behavior breaks. Why: a test that calculates its expected value with the code under test proves nothing.
- **T2** Write one test for each different way that a behavior can fail, and start with the normal case. Why: a test that no defect can break alone is a duplicate.
- **T3** Test one behavior in each test, and give the test a name that tells the behavior and the expected result.
- **T4** Keep tests independent: no shared state that changes, and no dependency on order.
- **T5** Test public behavior, not private details.
