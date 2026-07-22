/**
 * merge.cpp — Merge Sort (C++ reference implementation)
 *
 * Reference-only: not used by the web visualizer at runtime. Mirrors the
 * logic driving js/algorithms/merge.js.
 *
 * Time:  Best/Avg/Worst O(n log n)
 * Space: O(n) auxiliary buffer
 * Stable: Yes
 *
 * Compile:  g++ -std=c++17 -O2 -o merge merge.cpp
 * Run:      ./merge
 */

#include <iostream>
#include <vector>
#include <chrono>

using namespace std;

static void merge(vector<int>& arr, int lo, int mid, int hi,
                   long long& comparisons, long long& writes) {
    vector<int> left(arr.begin() + lo, arr.begin() + mid + 1);
    vector<int> right(arr.begin() + mid + 1, arr.begin() + hi + 1);

    size_t i = 0, j = 0;
    int k = lo;

    while (i < left.size() && j < right.size()) {
        ++comparisons;
        if (left[i] <= right[j]) {
            arr[k++] = left[i++];
        } else {
            arr[k++] = right[j++];
        }
        ++writes;
    }
    while (i < left.size()) { arr[k++] = left[i++]; ++writes; }
    while (j < right.size()) { arr[k++] = right[j++]; ++writes; }
}

static void mergeSortRange(vector<int>& arr, int lo, int hi,
                            long long& comparisons, long long& writes) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSortRange(arr, lo, mid, comparisons, writes);
    mergeSortRange(arr, mid + 1, hi, comparisons, writes);
    merge(arr, lo, mid, hi, comparisons, writes);
}

void mergeSort(vector<int>& arr, long long& comparisons, long long& writes) {
    comparisons = 0;
    writes = 0;
    if (arr.size() > 1) {
        mergeSortRange(arr, 0, static_cast<int>(arr.size()) - 1, comparisons, writes);
    }
}

static void printArray(const vector<int>& arr) {
    cout << "[ ";
    for (int v : arr) cout << v << " ";
    cout << "]" << endl;
}

int main() {
    vector<int> data = { 64, 25, 12, 22, 11, 90, 5, 77, 30, 34 };

    cout << "Merge Sort — before: ";
    printArray(data);

    long long comparisons = 0, writes = 0;
    auto start = chrono::high_resolution_clock::now();
    mergeSort(data, comparisons, writes);
    auto end = chrono::high_resolution_clock::now();

    cout << "Merge Sort — after:  ";
    printArray(data);

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Comparisons: " << comparisons << ", Auxiliary writes: " << writes
         << ", Time: " << elapsed.count() << " ms" << endl;

    return 0;
}
