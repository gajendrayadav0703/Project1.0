
export const DEFAULT_STARTER_CODE = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    // Write your solution here

    return 0;
}`,

  java: `import java.util.*;

class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Write your solution here

        sc.close();
    }
}`,

  python: `import sys

def solve():
    # Write your solution here
    pass

if __name__ == "__main__":
    solve()`,

  javascript: `const fs = require("fs");
const input = fs.readFileSync(0, "utf8").trim();

// Write your solution here
`,
};

export function getStarterCode(language, existingCode = "") {
  if (existingCode && existingCode.trim()) {
    return existingCode;
  }

  return DEFAULT_STARTER_CODE[language] || "";
}
