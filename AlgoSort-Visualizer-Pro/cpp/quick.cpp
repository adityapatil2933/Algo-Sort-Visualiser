/**
 * quick.cpp — Quick Sort (C++ reference implementation)
 *
 * Reference-only: not used by the web visualizer at runtime. Mirrors the
 * logic driving js/algorithms/quick.js (Lomuto partition, last element pivot).
 *
 * Time:  Best/Avg O(n log n)  |  Worst O(n^2) (e.g. already-sorted input
 *        with a naive last-element pivot)
 * Space: O(log n) recursion stack
 * Stable: No
 *
 * Compile:  g++ -std=c++17 -O2 -o quick quick.cpp
 * Run:      ./quick
 */

#include <iostream>
#include <vector>
#include <chrono>

using namespace std;

static int partition(vector<int>& arr, int lo, int hi,
                      long long& comparisons, long long& swaps) {
    int pivotValue = arr[hi];
    int i = lo - 1;

    for (int j = lo; j < hi; ++j) {
        ++comparisons;
        if (arr[j] < pivotValue) {
            ++i;
            if (i != j) {
                swap(arr[i], arr[j]);
                ++swaps;
            }
        }
    }

    if (i + 1 != hi) {
        swap(arr[i + 1], arr[hi]);
        ++swaps;
    }
    return i + 1;
}

static void quickSortRange(vector<int>& arr, int lo, int hi,
                            long long& comparisons, long long& swaps) {
    if (lo < hi) {
        int p = partition(arr, lo, hi, comparisons, swaps);
        quickSortRange(arr, lo, p - 1, comparisons, swaps);
        quickSortRange(arr, p + 1, hi, comparisons, swaps);
    }
}

void quickSort(vector<int>& arr, long long& comparisons, long long& swaps) {
    comparisons = 0;
    swaps = 0;
    if (!arr.empty()) {
        quickSortRange(arr, 0, static_cast<int>(arr.size()) - 1, comparisons, swaps);
    }
}

static void printArray(const vector<int>& arr) {
    cout << "[ ";
    for (int v : arr) cout << v << " ";
    cout << "]" << endl;
}

int main() {
    vector<int> data = { 64, 25, 12, 22, 11, 90, 5, 77, 30, 34 };

    cout << "Quick Sort — before: ";
    printArray(data);

    long long comparisons = 0, swaps = 0;
    auto start = chrono::high_resolution_clock::now();
    quickSort(data, comparisons, swaps);
    auto end = chrono::high_resolution_clock::now();

    cout << "Quick Sort — after:  ";
    printArray(data);

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Comparisons: " << comparisons << ", Swaps: " << swaps
         << ", Time: " << elapsed.count() << " ms" << endl;

    return 0;
}
