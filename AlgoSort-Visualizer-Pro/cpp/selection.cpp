/**
 * selection.cpp — Selection Sort (C++ reference implementation)
 *
 * Reference-only: not used by the web visualizer at runtime. Mirrors the
 * logic driving js/algorithms/selection.js.
 *
 * Time:  Best/Avg/Worst O(n^2) — always scans the full remainder
 * Space: O(1)
 * Stable: No
 *
 * Compile:  g++ -std=c++17 -O2 -o selection selection.cpp
 * Run:      ./selection
 */

#include <iostream>
#include <vector>
#include <chrono>

using namespace std;

void selectionSort(vector<int>& arr, long long& comparisons, long long& swaps) {
    comparisons = 0;
    swaps = 0;
    int n = static_cast<int>(arr.size());

    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;

        for (int j = i + 1; j < n; ++j) {
            ++comparisons;
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }

        if (minIdx != i) {
            swap(arr[i], arr[minIdx]);
            ++swaps;
        }
    }
}

static void printArray(const vector<int>& arr) {
    cout << "[ ";
    for (int v : arr) cout << v << " ";
    cout << "]" << endl;
}

int main() {
    vector<int> data = { 64, 25, 12, 22, 11, 90, 5, 77, 30, 34 };

    cout << "Selection Sort — before: ";
    printArray(data);

    long long comparisons = 0, swaps = 0;
    auto start = chrono::high_resolution_clock::now();
    selectionSort(data, comparisons, swaps);
    auto end = chrono::high_resolution_clock::now();

    cout << "Selection Sort — after:  ";
    printArray(data);

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Comparisons: " << comparisons << ", Swaps: " << swaps
         << ", Time: " << elapsed.count() << " ms" << endl;

    return 0;
}
