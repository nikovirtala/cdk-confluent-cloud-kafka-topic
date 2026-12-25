import { AwsCdkConstructLibraryProject, defaults } from "@nikovirtala/projen-constructs";
import { awscdk } from "projen";

const project = new AwsCdkConstructLibraryProject({
    author: "Niko Virtala",
    authorAddress: "niko.virtala@hey.com",
    cdkVersion: "2.227.0",
    defaultReleaseBranch: "main",
    devDeps: ["@nikovirtala/projen-constructs", "@types/aws-lambda", "@types/node"],
    bundledDeps: ["@aws-sdk/client-secrets-manager"],
    /*
     * The library applies its jsii default (which follows its TypeScript version) to JsiiProject
     * only, so AwsCdkConstructLibraryProject would fall back to projen's ~5.9.0. Take the library's.
     */
    jsiiVersion: defaults.jsiiVersion,
    lambdaOptions: { runtime: awscdk.LambdaRuntime.NODEJS_24_X },
    name: "cdk-confluent-cloud-kafka-topic",
    /*
     * pnpm skips an install when its workspace state file says node_modules is current. The upgrade
     * task runs `pnpm update`, which raises specifiers in package.json and pnpm-lock.yaml, and the
     * synth after it writes package.json back. The install that follows is then skipped and leaves
     * pnpm-lock.yaml out of step with package.json, which fails `pnpm i --frozen-lockfile`.
     * https://pnpm.io/settings#optimisticrepeatinstall
     */
    pnpmOptions: {
        workspaceYamlOptions: {
            optimisticRepeatInstall: false,
        },
    },
    projenrcTs: true,
    repositoryUrl: "https://github.com/nikovirtala/cdk-confluent-cloud-kafka-topic.git",

    // deps: [],                /* Runtime dependencies of this module. */
    // description: undefined,  /* The description is just a string that helps people understand the purpose of the package. */
    // packageName: undefined,  /* The "name" in package.json. */
});

/*
 * Add task to generate topic configuration types from Confluent Cloud documentation.
 * This task runs before compilation to ensure types are always up-to-date.
 */
const generateTypesTask = project.addTask("generate:types", {
    description: "Generate TypeScript types from Confluent Cloud documentation",
    exec: "tsx scripts/generate-topic-config-types.ts",
});

/* Run type generation before compilation */
project.preCompileTask.spawn(generateTypesTask);

/* Add generated documentation to gitignore */
project.gitignore.addPatterns("/docs/topic-config-reference.md");

project.synth();
